"use client";

import { sdk } from "@farcaster/miniapp-sdk";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { RankedStock } from "@/lib/market";
import type { ChainlinkRef } from "@/lib/chainlink";
import { BuyButton } from "@/components/BuyButton";
import { FeelCoins } from "@/components/FeelCoins";
import { Logo } from "@/components/Logo";
import { ShareButtons } from "@/components/ShareButtons";
import { PixelBackground } from "@/components/PixelBackground";

// Real DEX prices and ranking. Buy shows a live quote; signing the swap
// comes with the wallet step.

const usd = (n: number) =>
  n >= 1000
    ? `$${Math.round(n).toLocaleString("en-US")}`
    : `$${n.toFixed(n < 10 ? 3 : 2)}`;

const compact = (n: number) =>
  new Intl.NumberFormat("en-US", {
    notation: "compact",
    maximumFractionDigits: 1,
  }).format(n);

// Charts load per card as it nears the screen (one small request each), so
// the page itself never waits on them and we stay under GeckoTerminal's
// rate limit.
function Sparkline({ pool }: { pool: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [data, setData] = useState<number[] | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let cancelled = false;
    const load = async (attempt: number) => {
      try {
        const res = await fetch(`/api/sparkline?pool=${pool}`);
        if (!res.ok) throw new Error(String(res.status));
        const json = (await res.json()) as { closes: number[] };
        if (!cancelled) setData(json.closes);
      } catch {
        if (!cancelled && attempt < 4) setTimeout(() => load(attempt + 1), 6000);
      }
    };
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          io.disconnect();
          load(0);
        }
      },
      { rootMargin: "100% 0px" }, // start one screen early
    );
    io.observe(el);
    return () => {
      cancelled = true;
      io.disconnect();
    };
  }, [pool]);

  return (
    <div ref={ref} className="h-10 w-60">
      {data ? <SparklineSvg data={data} /> : null}
    </div>
  );
}

function SparklineSvg({ data }: { data: number[] }) {
  const w = 240;
  const h = 56;
  const min = Math.min(...data);
  const max = Math.max(...data);
  const span = max - min || 1;
  const pts = data
    .map(
      (v, i) =>
        `${((i / (data.length - 1)) * w).toFixed(1)},${(h - 4 - ((v - min) / span) * (h - 8)).toFixed(1)}`,
    )
    .join(" ");
  const up = data[data.length - 1] >= data[0];
  return (
    <svg
      viewBox={`0 0 ${w} ${h}`}
      className="h-10 w-60"
      role="img"
      aria-label="Price over the last 24 hours"
    >
      <polyline
        points={pts}
        fill="none"
        stroke={up ? "#34d399" : "#fb7185"}
        strokeWidth="2.5"
        strokeLinejoin="round"
        strokeLinecap="round"
      />
    </svg>
  );
}

function CastCard({ stock }: { stock: RankedStock }) {
  const top = stock.chatter?.top;
  if (!top) return null;
  const text = top.text.length > 140 ? `${top.text.slice(0, 140)}…` : top.text;

  async function open() {
    try {
      await sdk.actions.viewCast({ hash: top!.hash }); // inside Farcaster
    } catch {
      window.open(`https://farcaster.xyz/${top!.username}/${top!.hash.slice(0, 10)}`, "_blank");
    }
  }

  return (
    <button
      type="button"
      onClick={open}
      className="mt-2 max-w-xs rounded-xl bg-white/5 p-3 text-left text-sm text-white/80"
    >
      <span className="block text-xs text-white/40" suppressHydrationWarning>
        @{top.username} · {ago(Date.parse(top.timestamp) / 1000)} · {top.likes} likes
        {stock.chatter && stock.chatter.count24h > 0
          ? ` · ${stock.chatter.count24h} cast${stock.chatter.count24h > 1 ? "s" : ""} today`
          : ""}
      </span>
      {text}
    </button>
  );
}

function ago(unixSeconds: number): string {
  const mins = Math.max(0, Math.round((Date.now() / 1000 - unixSeconds) / 60));
  if (mins < 90) return `${mins}m ago`;
  const hours = Math.round(mins / 60);
  return hours < 48 ? `${hours}h ago` : `${Math.round(hours / 24)}d ago`;
}

// Small "reference" line: Chainlink where a feed exists, else Coinbase NAV.
// Shown with its age, since both freeze when the US market is closed.
function Reference({
  stock,
  refs,
}: {
  stock: RankedStock;
  refs: Record<string, ChainlinkRef>;
}) {
  const ref = refs[stock.symbol.replace(/c$/, "")];
  if (ref) {
    const gap = Math.abs(stock.priceUsd - ref.priceUsd) / ref.priceUsd;
    return (
      <p className="text-xs text-white/40" suppressHydrationWarning>
        Chainlink {usd(ref.priceUsd)} · {ago(ref.updatedAt)}
        {gap > 0.03 ? (
          <span className="text-amber-400"> · DEX is {(gap * 100).toFixed(1)}% away</span>
        ) : null}
      </p>
    );
  }
  if (stock.navPrice != null) {
    return (
      <p className="text-xs text-white/40" suppressHydrationWarning>
        Reference NAV {usd(stock.navPrice)}
        {stock.navPriceUpdatedAt
          ? ` · ${ago(Date.parse(stock.navPriceUpdatedAt) / 1000)}`
          : ""}
      </p>
    );
  }
  return null;
}

// Swipe right on a card (mostly horizontal, 80px+) to start a buy. It only
// opens the quote; the buyer still has to tick the box and confirm.
function swipeHandlers(address: string) {
  let x0 = 0, y0 = 0, t0 = 0;
  return {
    onTouchStart: (e: React.TouchEvent) => {
      x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; t0 = Date.now();
    },
    onTouchEnd: (e: React.TouchEvent) => {
      const dx = e.changedTouches[0].clientX - x0;
      const dy = e.changedTouches[0].clientY - y0;
      if (dx > 80 && Math.abs(dx) > Math.abs(dy) * 1.8 && Date.now() - t0 < 700) {
        sdk.haptics.impactOccurred("light").catch(() => {});
        window.dispatchEvent(new CustomEvent("stockreels:swipe-buy", { detail: address }));
      }
    },
  };
}

export function Feed({
  stocks,
  marketOpen,
  refs,
}: {
  stocks: RankedStock[];
  marketOpen: boolean;
  refs: Record<string, ChainlinkRef>;
}) {
  if (stocks.length === 0) {
    return (
      <main className="grid h-dvh place-items-center bg-[#0b0b0f] p-6 text-center text-white/60">
        Market data is unavailable right now. Try again in a minute.
      </main>
    );
  }

  return (
    <main className="h-dvh snap-y snap-mandatory overflow-y-scroll bg-[#0b0b0f] text-white">
      {stocks.map((s) => {
        const change = s.change24hPct;
        const up = (change ?? 0) >= 0;
        return (
          <section
            key={s.address}
            className="relative flex h-dvh snap-start flex-col justify-between gap-2 overflow-hidden px-6 py-4"
            {...swipeHandlers(s.address)}
          >
            <PixelBackground dark />
            <header className="flex items-center justify-between font-pixel text-sm font-bold text-white/60">
              <Link href="/" className="flex items-center gap-2.5 font-sans text-xl font-semibold tracking-tight text-white/80 hover:text-white"><Logo size={34} />Stock Reels</Link>
              <span className="flex flex-col items-end gap-1">
                <span className="flex items-center gap-1.5">
                  <span
                    className={`h-2 w-2 rounded-full ${marketOpen ? "bg-emerald-400" : "bg-amber-400"}`}
                  />
                  {marketOpen ? "US market open" : "US market closed, DEX price"}
                </span>
                <Link href="/desk" className="hover:text-white">Desk →</Link>
              </span>
            </header>

            <div className="flex min-h-0 flex-col items-center gap-1.5 text-center">
              {s.iconUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={s.iconUrl} alt="" className="h-14 w-14 rounded-2xl ring-2 ring-white/10" />
              ) : null}
              <h1 className="font-sans text-5xl font-light leading-none tracking-tight">{s.symbol}</h1>
              <p className="text-white/60">{s.name}</p>
              <p className="text-3xl font-medium tracking-[-0.7px]">{usd(s.priceUsd)}</p>
              {change != null ? (
                <p className={up ? "text-emerald-400" : "text-rose-400"}>
                  {up ? "▲" : "▼"} {Math.abs(change).toFixed(2)}% (24h)
                </p>
              ) : (
                <p className="text-white/40">24h change unavailable</p>
              )}
              {s.topPool ? <Sparkline pool={s.topPool} /> : <div className="h-10" />}
              <p className="text-sm text-white/50">
                {compact(s.volume24hUsd)} volume · {compact(s.liquidityUsd)}{" "}
                liquidity
              </p>
              <Reference stock={s} refs={refs} />
              <CastCard stock={s} />
              <FeelCoins token={s.address} symbol={s.symbol} />
            </div>

            <footer className="flex flex-col items-center gap-1.5">
              <BuyButton address={s.address} symbol={s.symbol} />
              <ShareButtons
                className="w-full max-w-xs"
                text={`${s.symbol} is moving: ${usd(s.priceUsd)}${change != null ? ` (${change >= 0 ? "+" : ""}${change.toFixed(1)}% 24h)` : ""} on Stock Reels`}
              />
              <p className="font-pixel text-sm font-bold uppercase tracking-wider text-white/50">
                Swipe right to buy →
              </p>
              <p className="text-[11px] text-white/40">
                Coinbase tokenized stocks are for eligible users outside the
                U.S. Not financial advice.
              </p>
            </footer>
          </section>
        );
      })}
    </main>
  );
}
