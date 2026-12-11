"use client";

import { sdk } from "@farcaster/miniapp-sdk";
import { useEffect, useRef, useState } from "react";
import type { FeelCoin, FeelStock } from "@/lib/feel";

const compact = (n: number) =>
  new Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 1 }).format(n);

async function open(url: string) {
  // openUrl only resolves inside a Farcaster client.
  if (await sdk.isInMiniApp()) await sdk.actions.openUrl(url);
  else window.open(url, "_blank", "noopener,noreferrer");
}

// Coins on Feel.cash paired with this stock. Loads when the card nears the
// screen; shows nothing if there are none or the request fails.
export function FeelCoins({ token, symbol, priceUsd }: { token: string; symbol: string; priceUsd: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const [coins, setCoins] = useState<FeelCoin[]>([]);
  const [market, setMarket] = useState<FeelStock | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let cancelled = false;
    const io = new IntersectionObserver(
      (entries) => {
        if (!entries.some((e) => e.isIntersecting)) return;
        io.disconnect();
        // The share price arrives quickly; the coin list can take longer.
        fetch(`/api/feel?token=${token}&only=market`)
          .then((r) => (r.ok ? r.json() : { market: null }))
          .then((j: { market: FeelStock | null }) => {
            if (!cancelled) setMarket(j.market);
          })
          .catch(() => {});
        fetch(`/api/feel?token=${token}`)
          .then((r) => (r.ok ? r.json() : { coins: [] }))
          .then((j: { coins: FeelCoin[] }) => {
            if (!cancelled) setCoins(j.coins);
          })
          .catch(() => {});
      },
      { rootMargin: "100% 0px" },
    );
    io.observe(el);
    return () => {
      cancelled = true;
      io.disconnect();
    };
  }, [token]);

  return (
    <div ref={ref} className="min-h-px w-full max-w-xs">
      {market ? (
        <button
          type="button"
          onClick={() => open(market.url)}
          className="mb-2 w-full rounded-2xl bg-[#f3f5ff] px-3 py-2 text-left text-xs text-[#55544f] hover:bg-[#e6ebff]"
        >
          <span className="flex items-center gap-2 font-semibold text-[#17171a]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/partners/feel.png" alt="" className="h-4 w-4 rounded" />
            Feel.cash share price ${market.sharePriceUsd.toFixed(2)}
            <span className="ml-auto text-[#0000ff]">↗</span>
          </span>
          <span className="mt-0.5 block">
            This token is {Math.abs((priceUsd / market.sharePriceUsd - 1) * 100).toFixed(1)}% {priceUsd >= market.sharePriceUsd ? "above" : "below"} it
            {market.session ? ` (${market.session} session)` : ""} · {market.issuers} issuers on {market.chains} chains
          </span>
        </button>
      ) : null}
      {coins.length > 0 ? (
        <>
          <p className="text-[11px] text-[#8e8d88]">
            Community coins paired with {symbol} on Feel.cash. User-made, not stock.
          </p>
          <ul className="mt-1 flex flex-wrap justify-center gap-1.5">
            {coins.map((c) => (
              <li key={c.address}>
                <button
                  type="button"
                  onClick={() => open(c.url)}
                  className="rounded-full bg-[#eef1ff] px-3 py-1 text-xs font-semibold text-[#0000ff] hover:bg-[#dfe5ff]"
                >
                  {c.symbol} · {compact(c.holders)} holders ↗
                </button>
              </li>
            ))}
          </ul>
        </>
      ) : null}
    </div>
  );
}
