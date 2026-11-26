// Chainlink reference prices for the tickers Coinbase publishes feeds for
// (Base docs, "Price Feeds"). Feeds run 24/5 and hold the last value when the
// US market is closed, so always show how old the value is.
import { cacheLife } from "next/cache";
import { createPublicClient, http, parseAbi } from "viem";
import { base } from "viem/chains";

const FEEDS: Record<string, `0x${string}`> = {
  AAPL: "0x787f13dEa48Db0897CbCDD985de77809D837F988",
  AMZN: "0x06A8E4b3aBB3B7543d8396FB2B763d22820cB295",
  GOOGL: "0x5bF49E0ffA937CE2FfF033c739aD7C634c4D34F2",
  META: "0x6526aE6797A76123638b863AeE4dD27Ba4E4b27D",
  MSFT: "0xeB10A6c9aa7E537aEd766C08c35Dae35B321b18c",
  MSTR: "0xB3cE282CD188b35DA0E38D8Bc7d58e33173D202a",
  NVDA: "0x04689a41629776563E6822F76f2e57D148d28513",
  SNDK: "0x388b0dC46C0Fb05A74BeE0994fa5b02c6Fcca2eA",
  SPCX: "0x6A634B235903C4ad6376892180d6fF8612e3Fa68",
  TSLA: "0xFaf869185383a24F8cb00e27BdA6b63B9905DCb4",
};

const abi = parseAbi([
  "function latestRoundData() view returns (uint80 roundId, int256 answer, uint256 startedAt, uint256 updatedAt, uint80 answeredInRound)",
]);

export type ChainlinkRef = { priceUsd: number; updatedAt: number }; // unix seconds

/** Keyed by tokenized symbol without the trailing "c" (e.g. "NVDA"). */
export async function getChainlinkRefs(): Promise<Record<string, ChainlinkRef>> {
  "use cache";
  cacheLife({ stale: 60, revalidate: 300, expire: 3600 });

  const client = createPublicClient({ chain: base, transport: http() });
  const entries = Object.entries(FEEDS);
  const results = await client.multicall({
    contracts: entries.map(([, address]) => ({
      address,
      abi,
      functionName: "latestRoundData" as const,
    })),
    allowFailure: true,
  });

  const out: Record<string, ChainlinkRef> = {};
  results.forEach((r, i) => {
    if (r.status !== "success") return;
    const [, answer, , updatedAt] = r.result;
    if (answer <= BigInt(0)) return;
    out[entries[i][0]] = {
      priceUsd: Number(answer) / 1e8,
      updatedAt: Number(updatedAt),
    };
  });
  if (Object.keys(out).length === 0) throw new Error("no Chainlink data");
  return out;
}
