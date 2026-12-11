import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { LaunchHelper } from "@/components/LaunchHelper";
import { Logo } from "@/components/Logo";
import { Page } from "@/components/Page";
import { YourCommunities } from "@/components/YourCommunities";
import { getFeelIndex, type FeelCoin } from "@/lib/feel";
import { getTokenizedStocks, type TokenizedStock } from "@/lib/stocks";

export const metadata: Metadata = { title: "Community coins · Stock Reels" };

const card = "rounded-3xl bg-white p-5 ring-1 ring-[#e3e7f5]";
const num = (n: number) => n.toLocaleString("en-US");
const money = (n: number) => `$${new Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 1 }).format(n)}`;

function FeelMark({ size }: { size: number }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img src="/partners/feel.png" alt="Feel.cash" width={size} height={size} className="rounded-[28%]" />;
}

function CoinImage({ coin, size }: { coin: FeelCoin; size: number }) {
  return coin.image ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={coin.image} alt="" width={size} height={size} loading="lazy" className="shrink-0 rounded-2xl bg-[#eef1ff] object-cover" style={{ width: size, height: size }} />
  ) : (
    <span className="grid shrink-0 place-items-center rounded-2xl bg-[#eef1ff] font-bold text-[#0000ff]" style={{ width: size, height: size }}>
      {coin.symbol.slice(0, 1)}
    </span>
  );
}

type Row = FeelCoin & { stock: TokenizedStock };

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className={card}>
      <dt className="text-xs font-semibold uppercase tracking-wider text-[#8e8d88]">{label}</dt>
      <dd className="mt-1 font-display text-3xl font-extrabold tabular-nums tracking-tight">{value}</dd>
    </div>
  );
}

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

  const all: Row[] = groups.flatMap((g) => g.coins.map((c) => ({ ...c, stock: g.stock }))).sort((a, b) => b.holders - a.holders);
  const top = all.slice(0, 3);

  return (
    <>
      <dl className="grid grid-cols-3 gap-3">
        <Stat label="Stock communities" value={num(groups.length)} />
        <Stat label="Coins shown" value={num(all.length)} />
        <Stat label="Holders" value={num(all.reduce((s, c) => s + c.holders, 0))} />
      </dl>

      <YourCommunities coins={all.map(({ stock, ...c }) => ({ ...c, stock: stock.symbol }))} />

      <section>
        <h2 className="font-display text-2xl font-bold tracking-tight">Most held right now</h2>
        <div className="mt-3 grid gap-3 md:grid-cols-3">
          {top.map((c, i) => (
            <a key={c.address} href={c.url} target="_blank" rel="noreferrer" className={`${card} flex flex-col gap-4 transition hover:-translate-y-0.5 hover:shadow-[0_14px_36px_rgba(0,10,120,0.12)]`}>
              <div className="flex items-start justify-between">
                <CoinImage coin={c} size={64} />
                <span className="font-accent text-4xl italic text-[#c9d1f0]">{i + 1}</span>
              </div>
              <p className="font-display text-xl font-bold">{c.symbol}</p>
              <p className="flex items-center gap-2 text-sm">
                {c.stock.iconUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={c.stock.iconUrl} alt="" className="h-5 w-5 rounded-full" />
                ) : null}
                paired with <b>{c.stock.symbol}</b>
              </p>
              <div className="flex justify-between border-t border-[#e3e7f5] pt-3 text-xs text-[#55544f]">
                <span><b className="text-[#17171a]">{num(c.holders)}</b> holders</span>
                {c.marketCapUsd != null ? <span><b className="text-[#17171a]">{money(c.marketCapUsd)}</b> market cap</span> : null}
              </div>
              <span className="rounded-full bg-[#0000ff] py-2 text-center text-sm font-semibold text-white">Open on Feel ↗</span>
            </a>
          ))}
        </div>
      </section>

      <section>
        <h2 className="font-display text-2xl font-bold tracking-tight">Communities by stock</h2>
        <div className="mt-3 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {groups.map(({ stock, coins }) => (
            <div key={stock.address} className={card}>
              <h3 className="flex items-center gap-3">
                {stock.iconUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={stock.iconUrl} alt="" className="h-9 w-9 rounded-full" />
                ) : null}
                <span>
                  <span className="block font-display text-lg font-bold leading-tight">{stock.symbol}</span>
                  <span className="block text-xs text-[#8e8d88]">{stock.name}</span>
                </span>
              </h3>
              <ul className="mt-3 flex flex-col gap-1.5">
                {coins.map((c) => (
                  <li key={c.address}>
                    <a href={c.url} target="_blank" rel="noreferrer" className="flex items-center gap-3 rounded-2xl p-2 hover:bg-[#f3f5ff]">
                      <CoinImage coin={c} size={36} />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-bold">{c.symbol}</span>
                        <span className="block text-xs text-[#8e8d88]">{num(c.holders)} holders</span>
                      </span>
                      <span aria-hidden className="text-[#0000ff]">↗</span>
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}

const HOW = [
  ["A coin is launched on Feel", "Its creator pairs it with a tokenized stock, such as NVDAc, instead of ETH."],
  ["We find it by contract", "Stock Reels reads Feel's public API and matches the pair address, never just a ticker."],
  ["It shows up in the feed", "The community sits on that stock's card, one tap from the coin on Feel."],
] as const;

async function Launch() {
  await connection();
  const stocks = await getTokenizedStocks().catch(() => []);
  return stocks.length > 0 ? <LaunchHelper stocks={stocks.map((s) => s.symbol)} /> : null;
}

export default function CommunityPage() {
  return (
    <Page active="/community" title="Community" lead="The people behind each stock, powered by Feel.cash.">
      <section className="relative overflow-hidden rounded-[32px] bg-[linear-gradient(135deg,#0000ff_0%,#1f6dff_55%,#7cc4ff_100%)] p-6 text-white sm:p-9">
        <div aria-hidden className="absolute -right-8 -top-12 h-56 w-56 rounded-full bg-white/25 blur-3xl" />
        <div className="flex items-center gap-3">
          <Logo size={52} />
          <span aria-hidden className="text-2xl font-light text-white/70">×</span>
          <FeelMark size={52} />
        </div>
        <h2 className="mt-4 font-display text-4xl font-extrabold leading-[1.02] tracking-[-0.035em] sm:text-5xl">
          Every stock <span className="font-accent font-normal italic">has a community.</span>
        </h2>
        <p className="mt-3 max-w-[560px] text-sm leading-relaxed text-white/90 sm:text-base">
          Coins launched on Feel.cash and paired with tokenized stocks, gathered next to the stock people are already talking about.
        </p>
        <div className="mt-5 flex flex-wrap gap-3 text-sm font-semibold">
          <Suspense fallback={<span className="rounded-full bg-white/60 px-5 py-2.5 text-[#0000ff]">Start a stock coin</span>}>
            <Launch />
          </Suspense>
          <Link href="/feed" className="rounded-full bg-white/15 px-5 py-2.5 ring-1 ring-white/40">See them in the feed</Link>
        </div>
      </section>

      <Suspense fallback={<p className={card}>Reading Feel.cash… the first load can take a minute.</p>}>
        <Coins />
      </Suspense>

      <ol className="grid gap-3 md:grid-cols-3">
        {HOW.map(([title, body], i) => (
          <li key={title} className={card}>
            <span className="font-accent text-4xl italic text-[#0000ff]">{i + 1}</span>
            <h3 className="mt-1 font-display text-lg font-bold">{title}</h3>
            <p className="mt-1 text-sm leading-relaxed text-[#55544f]">{body}</p>
          </li>
        ))}
      </ol>

      <p className="flex items-center gap-2 text-xs leading-relaxed text-[#8e8d88]">
        <FeelMark size={20} />
        Coin data from Feel.cash. Coins are user-made, are not shares, and are not endorsed by Stock Reels. Coins with fewer than 10 holders are hidden.
      </p>
    </Page>
  );
}
