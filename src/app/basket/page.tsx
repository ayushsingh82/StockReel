import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { BasketBuy } from "@/components/BasketBuy";
import { Logo } from "@/components/Logo";
import { parseBasket } from "@/lib/basket";
import { getQuotes, type Quote } from "@/lib/quotes";

// A basket someone shared: /basket?t=NVDA:5,TSLA:3. Opens as a mini app with
// the legs pre-filled; the buyer still confirms everything.
const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";
type Props = { searchParams: Promise<{ t?: string }> };

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const { t } = await searchParams;
  const legs = parseBasket(t);
  const names = legs.map((l) => `$${l.ticker}`).join(" ");
  const embed = {
    version: "1",
    imageUrl: `${appUrl}/api/og?t=${encodeURIComponent(t ?? "")}`,
    button: {
      title: "Buy this basket",
      action: {
        type: "launch_miniapp",
        name: "Stock Reels",
        url: `${appUrl}/basket?t=${encodeURIComponent(t ?? "")}`,
        splashImageUrl: `${appUrl}/icon.png`,
        splashBackgroundColor: "#0b0b0f",
      },
    },
  };
  return {
    title: legs.length ? `Basket: ${names}` : "Basket · Stock Reels",
    description: "Your feed is your basket. Buy this one in a tap.",
    other: { "fc:miniapp": JSON.stringify(embed) },
  };
}

async function Basket({ searchParams }: Props) {
  const { t } = await searchParams;
  const shared = parseBasket(t);
  const quotes: Record<string, Quote> = await getQuotes().catch(() => ({}));
  // Only legs we can price and route; anything else is shown as dropped.
  const legs = shared.flatMap((l) => {
    const q = quotes[l.ticker];
    return q ? [{ ...l, q }] : [];
  });
  const dropped = shared.filter((l) => !legs.some((x) => x.ticker === l.ticker));

  return (
    <div className="min-h-dvh bg-[#f5f4f0] text-[#17171a]">
    <main className="mx-auto flex min-h-dvh max-w-md flex-col gap-4 p-5">
      <Link href="/" className="flex items-center gap-2 font-pixel text-sm font-bold text-[#55544f] hover:text-[#17171a]">
        <Logo size={28} /> Stock Reels
      </Link>
      <h1 className="font-pixel text-3xl font-black">Shared basket</h1>
      {legs.length === 0 ? (
        <p className="text-[#55544f]">
          This basket is empty or its stocks aren&apos;t tradable right now.{" "}
          <Link href="/desk" className="underline">Build your own from your feed</Link>.
        </p>
      ) : (
        <>
          <ul className="flex flex-col gap-2">
            {legs.map((l) => (
              <li key={l.ticker} className="flex items-center gap-3 rounded-2xl bg-white p-3 ring-1 ring-black/5">
                {l.q.iconUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={l.q.iconUrl} alt="" className="h-9 w-9 rounded-lg" />
                ) : null}
                <div className="flex-1">
                  <p className="font-pixel text-lg font-black leading-none">{l.ticker}</p>
                  <p className="mt-1 text-xs text-[#8e8d88]">${l.q.priceUsd.toFixed(2)}</p>
                </div>
                <p className="text-sm font-medium">${l.usd.toFixed(2)}</p>
              </li>
            ))}
          </ul>
          {dropped.length ? (
            <p className="text-xs text-amber-700">
              Skipped (not tradable now): {dropped.map((d) => d.ticker).join(", ")}
            </p>
          ) : null}
          <BasketBuy legs={legs.map((l) => ({ address: l.q.address, symbol: l.q.symbol, usd: l.usd }))} />
        </>
      )}
      <p className="text-[11px] text-[#8e8d88]">
        Coinbase tokenized stocks are for eligible users outside the U.S. Not financial advice.
      </p>
    </main>
    </div>
  );
}

export default function BasketPage(props: Props) {
  return (
    <Suspense fallback={<main className="grid h-dvh place-items-center bg-[#f5f4f0] text-[#55544f]">Loading basket…</main>}>
      <Basket {...props} />
    </Suspense>
  );
}
