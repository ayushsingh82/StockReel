"use client";

import { useEffect, useState } from "react";
import { createPublicClient, erc20Abi, http } from "viem";
import { base } from "viem/chains";
import { useAccount } from "wagmi";
import type { FeelCoin } from "@/lib/feel";

export type PairedCoin = FeelCoin & { stock: string };

// Which of the listed Feel coins this wallet actually holds. Reads balances on
// Base mainnet, where the coins live; nothing is signed or sent.
export function YourCommunities({ coins }: { coins: PairedCoin[] }) {
  const { address } = useAccount();
  const [result, setResult] = useState<{ address: string; held: PairedCoin[] | null } | null>(null);

  useEffect(() => {
    if (!address) return;
    let cancelled = false;
    createPublicClient({ chain: base, transport: http() })
      .multicall({
        contracts: coins.map((c) => ({ address: c.address as `0x${string}`, abi: erc20Abi, functionName: "balanceOf", args: [address] }) as const),
      })
      .then((balances) => {
        const held = coins.filter((_, i) => balances[i].status === "success" && (balances[i].result as bigint) > BigInt(0));
        if (!cancelled) setResult({ address, held });
      })
      .catch(() => {
        if (!cancelled) setResult({ address, held: null });
      });
    return () => {
      cancelled = true;
    };
  }, [address, coins]);

  const mine = result && result.address === address ? result : null;
  const message = !address
    ? "Connect MetaMask to see which of these communities you are in."
    : !mine
      ? "Checking your wallet on Base…"
      : !mine.held
        ? "Could not read your wallet on Base. Try again."
        : mine.held.length === 0
          ? "This wallet doesn't hold any of these coins on Base yet."
          : null;

  return (
    <section className="rounded-3xl bg-white p-5 ring-1 ring-[#e3e7f5]">
      <h2 className="font-display text-xl font-bold tracking-tight">Your communities</h2>
      {message ? <p className="mt-1 text-sm text-[#55544f]">{message}</p> : null}
      {mine?.held?.length ? (
        <ul className="mt-3 flex flex-wrap gap-2">
          {mine.held.map((c) => (
            <li key={c.address}>
              <a href={c.url} target="_blank" rel="noreferrer" className="flex items-center gap-2 rounded-full bg-emerald-50 px-4 py-2 text-sm font-semibold text-emerald-800 ring-1 ring-emerald-200">
                ✓ {c.symbol} holder <span className="font-normal text-[#55544f]">· {c.stock}</span> ↗
              </a>
            </li>
          ))}
        </ul>
      ) : null}
    </section>
  );
}
