"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useAccount } from "wagmi";
import { basketParam } from "@/lib/basket";
import type { FeelCoin } from "@/lib/feel";
import { EXPLORER } from "@/lib/net";
import { readSaved, writeSaved, type SavedBasket } from "@/lib/saved";

type Tokens = Record<string, { address: string; icon: string | null }>;

// Feel.cash communities for the stocks in one basket.
function Communities({ tickers, tokens }: { tickers: string[]; tokens: Tokens }) {
  const [found, setFound] = useState<{ ticker: string; coin: FeelCoin }[]>([]);
  const key = tickers.join(",");

  useEffect(() => {
    let cancelled = false;
    Promise.all(
      key.split(",").map(async (ticker) => {
        const token = tokens[ticker];
        if (!token) return null;
        const res = await fetch(`/api/feel?token=${token.address}`).catch(() => null);
        const coin = res?.ok ? ((await res.json()) as { coins: FeelCoin[] }).coins[0] : undefined;
        return coin ? { ticker, coin } : null;
      }),
    ).then((rows) => {
      if (!cancelled) setFound(rows.filter((r) => r !== null));
    });
    return () => {
      cancelled = true;
    };
  }, [key, tokens]);

  if (found.length === 0) return null;
  return (
    <div className="mt-3 rounded-2xl bg-[#f3f5ff] p-3">
      <p className="flex items-center gap-2 text-xs font-semibold text-[#55544f]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/partners/feel.png" alt="" className="h-4 w-4 rounded" />
        Communities for your stocks on Feel.cash
      </p>
      <div className="mt-2 flex flex-wrap gap-1.5">
        {found.map(({ ticker, coin }) => (
          <a key={coin.address} href={coin.url} target="_blank" rel="noreferrer" className="rounded-full bg-white px-3 py-1 text-xs font-semibold text-[#0000ff]">
            {coin.symbol} <span className="font-normal text-[#8e8d88]">· {ticker}</span> ↗
          </a>
        ))}
      </div>
    </div>
  );
}

export function SavedBaskets({ tokens }: { tokens: Tokens }) {
  const [saved, setList] = useState<SavedBasket[] | null>(null);
  const { address } = useAccount();
  // Purchases come from the chain, so they show in any browser.
  const [history, setHistory] = useState<{ address: string; buys: SavedBasket[]; error?: string } | null>(null);

  useEffect(() => {
    if (!address) return;
    let cancelled = false;
    fetch(`/api/history?address=${address}`)
      .then((r) => r.json())
      .then((j: { buys?: SavedBasket[]; error?: string }) => {
        if (!cancelled) setHistory({ address, buys: j.buys ?? [], error: j.error });
      })
      .catch(() => {
        if (!cancelled) setHistory({ address, buys: [], error: "Could not read your purchases." });
      });
    return () => {
      cancelled = true;
    };
  }, [address]);

  useEffect(() => {
    // Storage only exists in the browser, so read it after mount.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setList(readSaved());
  }, []);

  if (!saved) return null;
  const mine = history && history.address === address ? history : null;
  const bought = new Set(mine?.buys.map((b) => b.txHash));
  const list = [...(mine?.buys ?? []), ...saved.filter((b) => !b.txHash || !bought.has(b.txHash))].sort((a, b) => b.at - a.at);
  const status = !address
    ? "Connect MetaMask to see what you have bought."
    : !mine
      ? "Reading your purchases from the chain…"
      : mine.error;
  const note = status ? <p className="rounded-2xl bg-[#f3f5ff] px-4 py-3 text-sm text-[#3d3d45]">{status}</p> : null;

  if (list.length === 0) {
    return (
      <>
      {note}
      <p className="rounded-3xl border border-dashed border-[#c9d1f0] p-8 text-center text-sm text-[#55544f]">
        Nothing saved yet. Build a basket on the <Link href="/desk" className="font-semibold text-[#0000ff] underline">Dashboard</Link> and buy it or press Save basket.
      </p>
      </>
    );
  }
  return (
    <>
    {note}
    <ul className="grid gap-3 sm:grid-cols-2">
      {list.map((b) => (
        <li key={b.txHash ?? b.at} className="rounded-3xl bg-white p-4 ring-1 ring-[#e3e7f5]">
          <div className="flex items-center justify-between">
            <p className="font-display text-xl font-bold">${b.legs.reduce((s, l) => s + l.usd, 0).toFixed(2)}</p>
            <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${b.txHash ? "bg-emerald-100 text-emerald-700" : "bg-[#eef1ff] text-[#0000ff]"}`}>{b.txHash ? "Bought" : "Saved"}</span>
          </div>
          <p className="text-xs text-[#8e8d88]">{new Date(b.at).toLocaleString()}</p>
          <ul className="mt-3 flex flex-col gap-2">
            {b.legs.map((l, i) => (
              <li key={`${l.ticker}-${i}`} className="flex items-center gap-3 text-sm">
                {tokens[l.ticker]?.icon ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={tokens[l.ticker].icon!} alt="" className="h-8 w-8 rounded-full" />
                ) : (
                  <span className="grid h-8 w-8 place-items-center rounded-full bg-[#eef1ff] text-xs font-bold text-[#0000ff]">{l.ticker.slice(0, 1)}</span>
                )}
                <span className="flex-1 font-semibold">{l.ticker}</span>
                <span className="tabular-nums text-[#55544f]">${l.usd.toFixed(2)}</span>
              </li>
            ))}
          </ul>
          <Communities tickers={b.legs.map((l) => l.ticker)} tokens={tokens} />
          <div className="mt-3 flex items-center gap-3 text-sm font-semibold">
            <Link href={`/basket?t=${basketParam(b.legs)}`} className="rounded-full bg-[#0000ff] px-4 py-2 text-white">{b.txHash ? "Buy again" : "Open and buy"}</Link>
            {b.txHash ? (
              <a href={`${EXPLORER}/tx/${b.txHash}`} target="_blank" rel="noreferrer" className="text-[#0000ff] underline">Transaction ↗</a>
            ) : null}
            {saved.some((x) => x.at === b.at) ? (
              <button
                type="button"
                onClick={() => {
                  const next = saved.filter((x) => x.at !== b.at);
                  writeSaved(next);
                  setList(next);
                }}
                className="text-[#8e8d88] underline"
              >
                Delete
              </button>
            ) : null}
          </div>
        </li>
      ))}
    </ul>
    </>
  );
}
