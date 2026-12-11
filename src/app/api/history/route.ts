import { createPublicClient, http, isAddress, parseAbiItem } from "viem";
import { baseSepolia } from "viem/chains";
import { TEST_MARKET, TESTNET } from "@/lib/net";

// GET /api/history?address=0x...  A wallet's purchases on the test market,
// read from the contract's Bought events, newest first.
const bought = parseAbiItem("event Bought(address indexed buyer, address indexed stock, uint256 usdcIn, uint256 out)");
// Just before the swap contract was deployed.
const FROM_BLOCK = BigInt(70_249_000);
const STEP = BigInt(5_000);
// The default public RPC rejects log queries of this size.
const RPC = process.env.BASE_SEPOLIA_LOGS_RPC ?? "https://base-sepolia-rpc.publicnode.com";

export async function GET(request: Request) {
  const buyer = new URL(request.url).searchParams.get("address") ?? "";
  if (!isAddress(buyer)) return Response.json({ error: "invalid address" }, { status: 400 });
  if (!TESTNET) return Response.json({ buys: [] });

  try {
    const client = createPublicClient({ chain: baseSepolia, transport: http(RPC) });
    const head = await client.getBlockNumber();
    const ranges: [bigint, bigint][] = [];
    for (let from = FROM_BLOCK; from <= head; from += STEP) {
      const to = from + STEP - BigInt(1);
      ranges.push([from, to > head ? head : to]);
    }
    const logs = [];
    // A few at a time, to stay inside the public RPC's limits.
    for (let i = 0; i < ranges.length; i += 4) {
      const part = await Promise.all(
        ranges.slice(i, i + 4).map(([fromBlock, toBlock]) =>
          client.getLogs({ address: TEST_MARKET.swap, event: bought, args: { buyer }, fromBlock, toBlock }),
        ),
      );
      logs.push(...part.flat());
    }

    const tickers = new Map(Object.entries(TEST_MARKET.stocks).map(([symbol, s]) => [s.token.toLowerCase(), symbol.replace(/c$/, "")]));
    // One transaction (a basket) can hold several buys.
    const byTx = new Map<string, { txHash: string; block: bigint; legs: { ticker: string; usd: number }[] }>();
    for (const log of logs) {
      const entry = byTx.get(log.transactionHash) ?? { txHash: log.transactionHash, block: log.blockNumber, legs: [] };
      entry.legs.push({ ticker: tickers.get(log.args.stock!.toLowerCase()) ?? "?", usd: Number(log.args.usdcIn) / 1e6 });
      byTx.set(log.transactionHash, entry);
    }
    const latest = [...byTx.values()].sort((a, b) => Number(b.block - a.block)).slice(0, 20);
    const buys = await Promise.all(
      latest.map(async ({ txHash, block, legs }) => {
        const { timestamp } = await client.getBlock({ blockNumber: block });
        return { txHash, at: Number(timestamp) * 1000, legs };
      }),
    );
    return Response.json({ buys });
  } catch {
    return Response.json({ error: "Could not read purchases from Base Sepolia. Try again." }, { status: 502 });
  }
}
