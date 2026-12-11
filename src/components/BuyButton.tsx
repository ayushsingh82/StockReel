"use client";

import { sdk } from "@farcaster/miniapp-sdk";
import { useEffect, useState } from "react";
import { encodeFunctionData, erc20Abi, formatUnits } from "viem";
import { CHAIN, EXPLORER, TESTNET } from "@/lib/net";
import { pickConnector } from "@/lib/wagmi";
import {
  useAccount,
  useConfig,
  useConnect,
  useSendCalls,
  useSendTransaction,
  useSwitchChain,
} from "wagmi";
import { readContract, waitForCallsStatus, waitForTransactionReceipt } from "wagmi/actions";
import { withSuffix } from "@/lib/attribution";
import { ShareButtons } from "@/components/ShareButtons";
import { ConnectWallet } from "@/components/ConnectWallet";
import { USDC, type Quote } from "@/lib/velora";

type State =
  | { kind: "idle" }
  | { kind: "loading" }
  | { kind: "quoted"; quote: Quote }
  | { kind: "working"; quote: Quote; step: string }
  | { kind: "done"; quote: Quote; txHash: string }
  | { kind: "error"; message: string; quote?: Quote }
  | { kind: "unavailable"; message: string };

const PRESETS = [1, 5, 10, 25];
const MAX_USD = Number(process.env.NEXT_PUBLIC_MAX_BUY_USD ?? 25);

type SwapBuild = {
  tx: { to: `0x${string}`; data: `0x${string}`; value: string };
  spender: `0x${string}`;
  usdcAmount: string;
};

export function BuyButton({
  address,
  symbol,
}: {
  address: string;
  symbol: string;
}) {
  const [state, setState] = useState<State>({ kind: "idle" });
  const [ack, setAck] = useState(false);
  const [amount, setAmount] = useState(1);
  const validAmount = Number.isFinite(amount) && amount > 0 && amount <= MAX_USD;

  const config = useConfig();
  const { address: account, chainId } = useAccount();
  const { connectAsync, connectors } = useConnect();
  const { switchChainAsync } = useSwitchChain();
  const { sendCallsAsync } = useSendCalls();
  const { sendTransactionAsync } = useSendTransaction();

  async function getQuote() {
    setState({ kind: "loading" });
    try {
      const res = await fetch(`/api/quote?token=${address}&usd=${amount}`);
      const json = await res.json();
      if (res.status === 422) {
        // No route / no liquidity: retrying won't help.
        setState({ kind: "unavailable", message: json.error ?? "Not available to buy right now" });
        return;
      }
      if (!res.ok) throw new Error(json.error ?? "Quote failed");
      setState({ kind: "quoted", quote: json.quote as Quote });
    } catch (e) {
      setState({
        kind: "error",
        message: e instanceof Error ? e.message : "Quote failed",
      });
    }
  }

  // Swiping a card to the right asks for a quote. It never spends anything:
  // the checkbox and "Confirm buy" are still required.
  useEffect(() => {
    const onSwipe = (e: Event) => {
      if ((e as CustomEvent<string>).detail !== address) return;
      if (state.kind === "idle" || state.kind === "error") getQuote();
    };
    window.addEventListener("stockreels:swipe-buy", onSwipe);
    return () => window.removeEventListener("stockreels:swipe-buy", onSwipe);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [address, state.kind]);

  async function confirm(quote: Quote) {
    sdk.haptics.impactOccurred("medium").catch(() => {});
    const step = (s: string) => setState({ kind: "working", quote, step: s });
    try {
      // 1. Wallet: Farcaster wallet first, then any injected wallet.
      let user = account;
      if (!user) {
        step("Connecting wallet…");
        user = (await connectAsync({ connector: await pickConnector(connectors) })).accounts[0];
      }

      // 2. Network.
      if ((chainId ?? CHAIN.id) !== CHAIN.id) {
        step(`Switching to ${CHAIN.name}…`);
        await switchChainAsync({ chainId: CHAIN.id });
      }

      // 3. Enough USDC?
      step("Checking balance…");
      const balance = await readContract(config, {
        address: USDC.address,
        abi: erc20Abi,
        functionName: "balanceOf",
        args: [user],
        chainId: CHAIN.id,
      });
      const need = BigInt(Math.round(quote.usdIn * 10 ** USDC.decimals));
      if (balance < need) {
        throw new Error(
          `Not enough USDC on ${CHAIN.name}. You have ${formatUnits(balance, USDC.decimals)}.`,
        );
      }

      // 4. Ask the server for calldata (fresh route, 1% slippage).
      step("Building swap…");
      const res = await fetch("/api/swap", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token: address, usd: quote.usdIn, userAddress: user }),
      });
      const built = (await res.json()) as SwapBuild & { error?: string };
      if (!res.ok) throw new Error(built.error ?? "Could not build swap");

      const approve = {
        to: USDC.address as `0x${string}`,
        data: encodeFunctionData({
          abi: erc20Abi,
          functionName: "approve",
          args: [built.spender, BigInt(built.usdcAmount)],
        }),
      };
      // The Builder Code suffix is appended to the swap calldata here, not via
      // the wallet's dataSuffix capability: Farcaster's wallet docs don't list
      // that capability, so it could be dropped silently. (Simulated on Base:
      // Velora's router accepts the extra trailing bytes.)
      const swap = {
        to: built.tx.to,
        data: withSuffix(built.tx.data),
        value: BigInt(built.tx.value || "0"),
      };

      // 5. Send. Preferred: one confirmation for approve + swap (EIP-5792
      //    wallet_sendCalls; Farcaster's wallet runs the calls in order, not
      //    atomically). Fallback: two plain transactions.
      step("Confirm in your wallet…");
      let txHash: string | undefined;
      try {
        const { id } = await sendCallsAsync({
          chainId: CHAIN.id,
          calls: [approve, swap],
        });
        step("Waiting for confirmation…");
        try {
          const status = await waitForCallsStatus(config, { id });
          if (status.status !== "success") throw new Error("Swap failed onchain");
          txHash =
            status.receipts?.[status.receipts.length - 1]?.transactionHash ?? id;
        } catch (e) {
          // Some wallets don't implement wallet_getCallsStatus. If the id is a
          // transaction hash, watch that instead.
          if (e instanceof Error && e.message === "Swap failed onchain") throw e;
          if (!/^0x[0-9a-fA-F]{64}$/.test(id)) throw e;
          const receipt = await waitForTransactionReceipt(config, {
            hash: id as `0x${string}`,
          });
          if (receipt.status !== "success") throw new Error("Swap failed onchain");
          txHash = id;
        }
      } catch (e) {
        if (!isUnsupported(e)) throw e;
        step("Approve USDC in your wallet…");
        const approveHash = await sendTransactionAsync({ ...approve, chainId: CHAIN.id });
        await waitForTransactionReceipt(config, { hash: approveHash });
        step("Confirm the swap in your wallet…");
        txHash = await sendTransactionAsync({ ...swap, chainId: CHAIN.id });
        step("Waiting for confirmation…");
        const receipt = await waitForTransactionReceipt(config, { hash: txHash as `0x${string}` });
        if (receipt.status !== "success") throw new Error("Swap failed onchain");
      }

      sdk.haptics.notificationOccurred("success").catch(() => {});
      setState({ kind: "done", quote, txHash: txHash ?? "" });
    } catch (e) {
      sdk.haptics.notificationOccurred("error").catch(() => {});
      setState({
        kind: "error",
        quote,
        message: friendly(e),
      });
    }
  }

  const q: Quote | null =
    state.kind === "quoted" || state.kind === "working" || state.kind === "done"
      ? state.quote
      : state.kind === "error"
        ? (state.quote ?? null)
        : null;
  const busy = state.kind === "working" || state.kind === "loading";

  return (
    <div className="flex w-full max-w-xs flex-col items-stretch gap-3">
      <ConnectWallet className="border border-[#0000ff] text-[#0000ff] hover:bg-[#eef1ff] lg:hidden" />
      {state.kind === "idle" || state.kind === "error" || state.kind === "quoted" ? (
        <div className="flex flex-col gap-2">
          <div className="grid grid-cols-4 gap-2">
            {PRESETS.filter((n) => n <= MAX_USD).map((n) => (
              <button
                key={n}
                type="button"
                onClick={() => { setAmount(n); setState({ kind: "idle" }); setAck(false); }}
                className={`rounded-full py-2 text-sm font-semibold ${amount === n ? "bg-[#0000ff] text-white" : "bg-[#f5f4f0] text-[#17171a] hover:bg-[#eceae4]"}`}
              >
                ${n}
              </button>
            ))}
          </div>
          <label className="flex items-center gap-2 rounded-full border border-black/10 px-4 py-2 text-sm text-[#55544f]">
            Custom $
            <input
              type="number"
              inputMode="decimal"
              min={0.5}
              max={MAX_USD}
              step="any"
              value={Number.isFinite(amount) ? amount : ""}
              onChange={(e) => { setAmount(e.target.value === "" ? NaN : Number(e.target.value)); setState({ kind: "idle" }); setAck(false); }}
              className="w-full bg-transparent text-right text-[#17171a] outline-none"
            />
          </label>
          {!validAmount ? (
            <p className="text-xs text-amber-700">Enter an amount up to ${MAX_USD}.</p>
          ) : null}
        </div>
      ) : null}
      {q ? (
        <div className="rounded-2xl bg-[#f5f4f0] p-4 text-left text-sm">
          <Row k="You pay" v={`$${q.usdIn.toFixed(2)} USDC`} />
          <Row k="You get" v={`${q.tokenOut.toFixed(6)} ${symbol}`} />
          <Row k="≈ Shares" v={q.sharesOut.toFixed(6)} />
          <Row k="Min after slippage" v={q.minTokenOut.toFixed(6)} />
          <Row k="Price paid" v={`$${q.execPriceUsd.toFixed(2)}`} />
          {q.gasUsd != null ? <Row k="Est. gas" v={`~$${q.gasUsd.toFixed(3)}`} /> : null}
          {q.venue ? <p className="mt-2 text-[11px] text-[#8e8d88]">via {q.venue}</p> : null}
        </div>
      ) : null}

      {state.kind === "error" ? (
        <p className="text-center text-sm text-rose-600">{state.message}</p>
      ) : null}

      {state.kind === "unavailable" ? (
        <>
          <p className="text-center text-sm text-amber-700">{state.message}</p>
          <button
            type="button"
            disabled
            className="rounded-full bg-[#0000ff] py-4 text-lg font-semibold text-white opacity-40"
          >
            Not available to buy
          </button>
        </>
      ) : null}

      {state.kind === "working" ? (
        <p className="text-center text-sm text-[#55544f]">{state.step}</p>
      ) : null}

      {state.kind === "done" ? (
        <>
        <ShareButtons tone="light" text={`Just bought $${q?.usdIn ?? amount} of ${symbol} on Base with Stock Reels`} />
        <a
          href={state.txHash ? `${EXPLORER}/tx/${state.txHash}` : EXPLORER}
          target="_blank"
          rel="noreferrer"
          className="rounded-full bg-emerald-400 py-4 text-center text-lg font-semibold text-black"
        >
          Bought. View on Basescan
        </a>
        </>
      ) : q ? (
        <>
          <label className="flex items-start gap-2 text-left text-xs text-[#55544f]">
            <input
              type="checkbox"
              checked={ack}
              onChange={(e) => setAck(e.target.checked)}
              className="mt-0.5"
            />
            {TESTNET ? "Testnet: these are our test tokens, not real stocks. " : ""}I am not in the U.S., and I understand this is a risky,
            non-advice trade.
          </label>
          <button
            type="button"
            disabled={busy || !ack}
            onClick={() => confirm(q)}
            className="rounded-full bg-[#0000ff] py-4 text-lg font-semibold text-white disabled:opacity-50"
          >
            {busy ? "Working…" : `Confirm buy $${q.usdIn}`}
          </button>
        </>
      ) : state.kind === "unavailable" ? null : (
        <button
          type="button"
          onClick={getQuote}
          disabled={busy || !validAmount}
          className="rounded-full bg-[#0000ff] py-4 text-lg font-semibold text-white disabled:opacity-60"
        >
          {state.kind === "loading" ? "Getting quote…" : `Buy $${validAmount ? amount : "…"}`}
        </button>
      )}
    </div>
  );
}

function Row({ k, v }: { k: string; v: string }) {
  return (
    <div className="flex justify-between">
      <span className="text-[#8e8d88]">{k}</span>
      <span>{v}</span>
    </div>
  );
}

// Wallets that don't implement wallet_sendCalls (EIP-5792).
function isUnsupported(e: unknown): boolean {
  const m = e instanceof Error ? `${e.name} ${e.message}`.toLowerCase() : "";
  return (
    m.includes("not supported") ||
    m.includes("unsupported") ||
    m.includes("method not found") ||
    m.includes("does not exist") ||
    m.includes("wallet_sendcalls")
  );
}

function friendly(e: unknown): string {
  const m = e instanceof Error ? e.message : String(e);
  if (/user rejected|denied|cancel/i.test(m)) return "Cancelled in wallet.";
  return m.length > 160 ? `${m.slice(0, 160)}…` : m;
}
