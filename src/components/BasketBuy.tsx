"use client";

import { sdk } from "@farcaster/miniapp-sdk";
import { useState } from "react";
import { encodeFunctionData, erc20Abi, formatUnits } from "viem";
import { base } from "wagmi/chains";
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
import { USDC } from "@/lib/velora";
import { ShareButtons } from "@/components/ShareButtons";
import { basketParam } from "@/lib/basket";

const APP_URL = process.env.NEXT_PUBLIC_APP_URL ?? "";

export type BasketLeg = { address: string; symbol: string; usd: number };

type SwapBuild = {
  tx: { to: `0x${string}`; data: `0x${string}`; value: string };
  spender: `0x${string}`;
  usdcAmount: string;
};
type State =
  | { kind: "idle" }
  | { kind: "working"; step: string }
  | { kind: "done"; txHash: string; legs: BasketLeg[] }
  | { kind: "error"; message: string };

// Buys every leg of a basket with one wallet confirmation: the USDC approvals
// and all the swaps go out as one wallet_sendCalls batch (calls run in order,
// not atomically). Wallets without batching get one transaction at a time.
export function BasketBuy({ legs }: { legs: BasketLeg[] }) {
  const [state, setState] = useState<State>({ kind: "idle" });
  const [ack, setAck] = useState(false);

  const config = useConfig();
  const { address: account, chainId } = useAccount();
  const { connectAsync, connectors } = useConnect();
  const { switchChainAsync } = useSwitchChain();
  const { sendCallsAsync } = useSendCalls();
  const { sendTransactionAsync } = useSendTransaction();

  const total = legs.reduce((s, l) => s + l.usd, 0);
  const busy = state.kind === "working";

  async function buy() {
    sdk.haptics.impactOccurred("medium").catch(() => {});
    const step = (s: string) => setState({ kind: "working", step: s });
    const snapshot = legs;
    try {
      let user = account;
      if (!user) {
        step("Connecting wallet…");
        let lastErr: unknown;
        for (const connector of connectors) {
          try {
            user = (await connectAsync({ connector })).accounts[0];
            break;
          } catch (e) {
            lastErr = e;
          }
        }
        if (!user) throw lastErr instanceof Error ? lastErr : new Error("No wallet available");
      }
      if ((chainId ?? base.id) !== base.id) {
        step("Switching to Base…");
        await switchChainAsync({ chainId: base.id });
      }

      step("Checking balance…");
      const need = BigInt(Math.round(total * 10 ** USDC.decimals));
      const balance = await readContract(config, {
        address: USDC.address,
        abi: erc20Abi,
        functionName: "balanceOf",
        args: [user],
        chainId: base.id,
      });
      if (balance < need) {
        throw new Error(
          `Not enough USDC on Base. You have ${formatUnits(balance, USDC.decimals)}, need ${total.toFixed(2)}.`,
        );
      }

      // Fresh calldata for every leg. If any leg has no route, stop before
      // anything is sent, and say which ticker to remove.
      step("Building swaps…");
      const builds = await Promise.all(
        snapshot.map(async (l) => {
          const res = await fetch("/api/swap", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ token: l.address, usd: l.usd, userAddress: user }),
          });
          const json = (await res.json()) as SwapBuild & { error?: string };
          if (!res.ok) throw new Error(`${l.symbol}: ${json.error ?? "could not build swap"}`);
          return json;
        }),
      );

      // One approval per spender, for the sum of what it will pull.
      const owed = new Map<`0x${string}`, bigint>();
      for (const b of builds) {
        owed.set(b.spender, (owed.get(b.spender) ?? BigInt(0)) + BigInt(b.usdcAmount));
      }
      const approvals = [...owed].map(([spender, amount]) => ({
        to: USDC.address as `0x${string}`,
        data: encodeFunctionData({ abi: erc20Abi, functionName: "approve", args: [spender, amount] }),
      }));
      const swaps = builds.map((b) => ({
        to: b.tx.to,
        data: withSuffix(b.tx.data),
        value: BigInt(b.tx.value || "0"),
      }));

      step("Confirm in your wallet…");
      let txHash = "";
      try {
        const { id } = await sendCallsAsync({ chainId: base.id, calls: [...approvals, ...swaps] });
        step("Waiting for confirmation…");
        try {
          const status = await waitForCallsStatus(config, { id });
          if (status.status !== "success") throw new Error("Basket failed onchain");
          txHash = status.receipts?.[status.receipts.length - 1]?.transactionHash ?? id;
        } catch (e) {
          if (e instanceof Error && e.message === "Basket failed onchain") throw e;
          if (!/^0x[0-9a-fA-F]{64}$/.test(id)) throw e;
          const r = await waitForTransactionReceipt(config, { hash: id as `0x${string}` });
          if (r.status !== "success") throw new Error("Basket failed onchain");
          txHash = id;
        }
      } catch (e) {
        if (!isUnsupported(e)) throw e;
        for (const [i, call] of [...approvals, ...swaps].entries()) {
          step(`Confirm transaction ${i + 1} of ${approvals.length + swaps.length}…`);
          const hash = await sendTransactionAsync({ ...call, chainId: base.id });
          const r = await waitForTransactionReceipt(config, { hash });
          if (r.status !== "success") throw new Error("A swap failed onchain");
          txHash = hash;
        }
      }

      sdk.haptics.notificationOccurred("success").catch(() => {});
      setState({ kind: "done", txHash, legs: snapshot });
    } catch (e) {
      sdk.haptics.notificationOccurred("error").catch(() => {});
      setState({ kind: "error", message: friendly(e) });
    }
  }

  if (state.kind === "done") {
    return (
      <div className="flex flex-col gap-2">
        <ShareButtons
          tone="light"
          url={`${APP_URL}/basket?t=${encodeURIComponent(basketParam(state.legs.map((l) => ({ ticker: l.symbol.replace(/c$/, ""), usd: l.usd }))))}`}
          text={`Just bought a $${total.toFixed(0)} basket of ${state.legs.map((l) => `$${l.symbol.replace(/c$/, "")}`).join(" ")} straight from my feed. Your feed is your basket. Copy it:`}
        />
        <a
          href={state.txHash ? `https://basescan.org/tx/${state.txHash}` : "https://basescan.org"}
          target="_blank"
          rel="noreferrer"
          className="rounded-full bg-emerald-500 py-3.5 text-center text-base font-semibold text-white"
        >
          Basket bought. View on Basescan
        </a>
        <button
          type="button"
          onClick={() => setState({ kind: "idle" })}
          className="text-xs text-[#8e8d88] underline"
        >
          Build another
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-2">
      <label className="flex items-start gap-2 text-left text-xs text-[#55544f]">
        <input
          type="checkbox"
          checked={ack}
          onChange={(e) => setAck(e.target.checked)}
          className="mt-0.5"
        />
        I am not in the U.S., and I understand these are risky, non-advice trades.
      </label>
      {state.kind === "error" ? <p className="text-sm text-rose-600">{state.message}</p> : null}
      {state.kind === "working" ? <p className="text-sm text-[#55544f]">{state.step}</p> : null}
      <button
        type="button"
        disabled={busy || !ack || legs.length === 0}
        onClick={buy}
        className="rounded-full bg-[#0000ff] py-3.5 text-base font-semibold text-white shadow-[0_10px_24px_rgba(0,0,255,0.25)] transition-transform hover:-translate-y-0.5 disabled:opacity-40 disabled:shadow-none disabled:hover:translate-y-0"
      >
        {busy ? "Working…" : `Buy basket · $${total.toFixed(2)}`}
      </button>
    </div>
  );
}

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
  return m.length > 200 ? `${m.slice(0, 200)}…` : m;
}
