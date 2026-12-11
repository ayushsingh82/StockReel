import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense } from "react";
import { Page } from "@/components/Page";
import { getFeelIndex } from "@/lib/feel";
import { getTokenizedStocks } from "@/lib/stocks";

export const metadata: Metadata = { title: "Community coins · Stock Reels" };

const card = "rounded-3xl bg-white p-4 ring-1 ring-[#e3e7f5]";

async function Coins() {
  await connection();
  const result = await Promise.all([getTokenizedStocks(), getFeelIndex()]).catch(() => null);
  if (!result) return <p className={card}>Feel.cash is not responding. Try again in a minute.</p>;
  const [stocks, index] = result;
  const groups = stocks
    .map((s) => ({ stock: s, coins: index[s.address.toLowerCase()] ?? [] }))
    .filter((g) => g.coins.length > 0)
    .sort((a, b) => b.coins[0].holders - a.coins[0].holders);
  if (groups.length === 0) return <p className={card}>No paired coins qualify right now.</p>;

  return (
    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
      {groups.map(({ stock, coins }) => (
        <section key={stock.address} className={card}>
          <h2 className="flex items-center gap-2.5 font-display text-lg font-bold">
            {stock.iconUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={stock.iconUrl} alt="" className="h-8 w-8 rounded-full" />
            ) : null}
            {stock.symbol}
          </h2>
          <ul className="mt-3 flex flex-col gap-2">
            {coins.map((c) => (
              <li key={c.address}>
                <a href={c.url} target="_blank" rel="noreferrer" className="flex items-center justify-between rounded-xl bg-[#f3f5ff] px-3 py-2 text-sm hover:bg-[#e6ebff]">
                  <span className="font-semibold text-[#0000ff]">{c.symbol} ↗</span>
                  <span className="text-xs text-[#55544f]">{c.holders.toLocaleString("en-US")} holders</span>
                </a>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}

export default function CommunityPage() {
  return (
    <Page active="/community" title="Community coins" lead="Coins on Feel.cash paired with a tokenized stock. They are user-made and are not shares.">
      <Suspense fallback={<p className={card}>Reading Feel.cash… the first load can take a minute.</p>}>
        <Coins />
      </Suspense>
    </Page>
  );
}
