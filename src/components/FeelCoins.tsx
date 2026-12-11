"use client";

import { sdk } from "@farcaster/miniapp-sdk";
import { useEffect, useRef, useState } from "react";
import type { FeelCoin } from "@/lib/feel";

const compact = (n: number) =>
  new Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 1 }).format(n);

async function open(url: string) {
  // openUrl only resolves inside a Farcaster client.
  if (await sdk.isInMiniApp()) await sdk.actions.openUrl(url);
  else window.open(url, "_blank", "noopener,noreferrer");
}

// Coins on Feel.cash paired with this stock. Loads when the card nears the
// screen; shows nothing if there are none or the request fails.
export function FeelCoins({ token, symbol }: { token: string; symbol: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [coins, setCoins] = useState<FeelCoin[]>([]);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let cancelled = false;
    const io = new IntersectionObserver(
      (entries) => {
        if (!entries.some((e) => e.isIntersecting)) return;
        io.disconnect();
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
