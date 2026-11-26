import Link from "next/link";
import { PixelBackground } from "@/components/PixelBackground";
import { getTokenizedStocks } from "@/lib/stocks";
import { Footer, Navbar } from "@/components/SiteChrome";
import { Reveal } from "@/components/Reveal";

const TICKERS = ["NVDA","TSLA","AAPL","MSFT","AMZN","META","GOOGL","COIN","MSTR","HOOD","SPY","QQQ"];

const SEC_LABEL = "text-xs font-semibold uppercase tracking-[0.22em] text-[#0000FF]";
const H2 = "mt-3 text-[34px] font-semibold leading-[1.05] tracking-[-1.2px] md:text-[52px]";

// Marketing page for web visitors. The mini app itself lives at /feed.

const STEPS = [
  {
    n: "01",
    title: "Open the feed",
    body: "Launch Stock Reels inside Farcaster. No signup, no separate wallet app.",
  },
  {
    n: "02",
    title: "Swipe the movers",
    body: "Each full-screen card is a tokenized stock: live price, 24h move, a mini chart, and the cast that is getting people talking.",
  },
  {
    n: "03",
    title: "Pick an amount and buy",
    body: "Choose $1, $5, $10 or your own amount. One confirmation swaps USDC for the stock token on Base. See it on Basescan right away.",
  },
];

const FEATURES = [
  {
    icon: "activity",
    title: "Ranked by real activity",
    body: "Cards are ordered by trading volume and price movement from live onchain markets, not by a fixed list.",
  },
  {
    icon: "chat",
    title: "Farcaster chatter boost",
    body: "Stocks people are casting about move up, and the top cast shows on the card so you see why it is moving.",
  },
  {
    icon: "scale",
    title: "Honest prices",
    body: "DEX price on every card, with a Chainlink reference and its age where a feed exists. Market closed? It says so.",
  },
  {
    icon: "coin",
    title: "Your amount, your call",
    body: "You pick the amount, with a safety cap per buy. No leverage, no shorting. A low-risk way to try tokenized stocks.",
  },
  {
    icon: "clock",
    title: "Always on",
    body: "Tokenized stocks on Base trade 24/7, so the feed never sleeps, even when the US market does.",
  },
  {
    icon: "tag",
    title: "Attributed onchain",
    body: "Trades carry a Base Builder Code, so activity from Stock Reels is measurable.",
  },
];

const FAQ = [
  {
    q: "What am I buying?",
    a: "Coinbase-issued tokenized stocks on Base. Each token represents a beneficial interest in shares held by a custodian, and the share-to-token ratio can change over time for corporate actions.",
  },
  {
    q: "Who can use it?",
    a: "Coinbase tokenized stocks are only for persons in eligible jurisdictions outside the U.S. The app asks you to confirm before every buy.",
  },
  {
    q: "Is this financial advice?",
    a: "No. Stock Reels is an experimental project. Prices can move fast, thin markets can have wide spreads, and you can lose what you put in.",
  },
  {
    q: "Where do prices come from?",
    a: "Card prices come from onchain DEX markets. The buy screen shows the actual swap quote. Chainlink and Coinbase reference values are shown for comparison when available.",
  },
];

function Glyph({ name }: { name: string }) {
  const p = { fill: "currentColor", shapeRendering: "crispEdges" as const };
  return (
    <svg viewBox="0 0 24 24" className="h-6 w-6" aria-hidden>
      {name === "activity" && (<><rect x="2" y="14" width="4" height="8" {...p} /><rect x="8" y="8" width="4" height="14" {...p} /><rect x="14" y="11" width="4" height="11" {...p} /><rect x="20" y="3" width="2" height="19" {...p} /></>)}
      {name === "chat" && (<><rect x="2" y="3" width="20" height="14" {...p} /><rect x="5" y="17" width="4" height="4" {...p} /><rect x="6" y="8" width="12" height="2" fill="#fff" /><rect x="6" y="12" width="7" height="2" fill="#fff" /></>)}
      {name === "scale" && (<><rect x="11" y="3" width="2" height="17" {...p} /><rect x="3" y="6" width="18" height="2" {...p} /><rect x="3" y="8" width="2" height="5" {...p} /><rect x="19" y="8" width="2" height="5" {...p} /><rect x="7" y="20" width="10" height="2" {...p} /></>)}
      {name === "coin" && (<><rect x="6" y="3" width="12" height="18" {...p} /><rect x="3" y="6" width="18" height="12" {...p} /><rect x="11" y="7" width="2" height="10" fill="#fff" /><rect x="9" y="9" width="6" height="2" fill="#fff" /></>)}
      {name === "clock" && (<><rect x="4" y="2" width="16" height="20" {...p} /><rect x="2" y="4" width="20" height="16" {...p} /><rect x="11" y="6" width="2" height="7" fill="#fff" /><rect x="11" y="11" width="6" height="2" fill="#fff" /></>)}
      {name === "tag" && (<><rect x="3" y="3" width="10" height="2" {...p} /><rect x="3" y="3" width="2" height="10" {...p} /><rect x="3" y="11" width="10" height="2" {...p} /><rect x="11" y="3" width="2" height="10" {...p} /><rect x="13" y="13" width="8" height="8" {...p} /><rect x="6" y="6" width="4" height="4" {...p} /></>)}
    </svg>
  );
}

function StepArt({ n }: { n: string }) {
  // tiny pixel illustrations: a card, a swipe, a buy button
  return (
    <svg viewBox="0 0 120 64" className="h-16 w-32" aria-hidden shapeRendering="crispEdges">
      {n === "01" && (<><rect x="30" y="4" width="60" height="56" fill="#fff" stroke="#111" /><rect x="40" y="12" width="14" height="14" fill="#0000FF" /><rect x="58" y="14" width="24" height="4" fill="#111" /><rect x="58" y="22" width="16" height="3" fill="#B4BBC4" /><rect x="40" y="36" width="42" height="4" fill="#DDE3E9" /><rect x="40" y="46" width="30" height="4" fill="#DDE3E9" /></>)}
      {n === "02" && (<><rect x="14" y="10" width="44" height="44" fill="#fff" stroke="#B4BBC4" /><rect x="40" y="6" width="44" height="44" fill="#fff" stroke="#111" /><polyline points="46,40 56,30 64,34 78,16" fill="none" stroke="#0000FF" strokeWidth="3" /><rect x="88" y="26" width="20" height="4" fill="#0000FF" /><rect x="100" y="22" width="4" height="12" fill="#0000FF" /></>)}
      {n === "03" && (<><rect x="14" y="14" width="92" height="36" fill="#0000FF" stroke="#111" /><rect x="20" y="20" width="92" height="36" fill="none" stroke="#111" opacity="0" /><rect x="40" y="28" width="40" height="6" fill="#fff" /><rect x="86" y="26" width="10" height="10" fill="#fff" /><rect x="40" y="40" width="26" height="4" fill="#B4BBFF" /></>)}
    </svg>
  );
}

function Eyebrow({ children }: { children: React.ReactNode }) {
  return (
    <p className="inline-flex items-center gap-2 font-pixel text-sm font-bold uppercase tracking-[0.18em] text-[#0000FF]">
      <span className="illo-pulse h-1.5 w-1.5 rounded-none bg-[#0000FF]" />
      {children}
    </p>
  );
}

function MockCard({ icon }: { icon?: string | null }) {
  return (
    <div
      aria-hidden
      className="relative mx-auto w-72 rounded-none border border-[#111111] bg-white p-6 shadow-[6px_6px_0_#0000FF]"
    >
      {icon ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={icon} alt="" className="mx-auto h-16 w-16 rounded-none" />
      ) : (
        <div className="mx-auto grid h-16 w-16 place-items-center rounded-none bg-[#0000FF] text-2xl font-bold text-white">N</div>
      )}
      <p className="mt-4 text-center text-3xl font-medium tracking-tight">NVDAc</p>
      <p className="text-center text-sm text-[#787878]">tokenized stock</p>
      <svg viewBox="0 0 240 70" className="mx-auto mt-5 h-16 w-full">
        <polyline
          points="0,58 25,50 50,54 75,36 100,42 125,24 150,30 175,14 200,20 240,6"
          fill="none"
          stroke="#0000FF"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      <p className="mt-3 rounded-none bg-[#f8f8f8] p-3 text-xs text-[#6F6F6F]">
        The cast that is getting people talking shows up right here.
      </p>
      <div className="mt-5 rounded-none bg-[#0000FF] py-3 text-center font-semibold text-white">
        Buy
      </div>
    </div>
  );
}

export default async function Landing() {
  const all = await getTokenizedStocks().catch(() => []);
  const ticks = TICKERS.map((t) => {
    const m = all.find((x) => x.symbol === `${t}c`);
    return { t, icon: m?.iconUrl ?? null };
  });
  return (
    <div className="min-h-dvh bg-white font-sans text-[#111111]">
      <Navbar />

      <section className="relative overflow-hidden bg-white text-[#111111]">
                <div className="relative mx-auto grid max-w-5xl items-center gap-12 px-6 pb-16 pt-14 md:grid-cols-[1.2fr_0.8fr]">
          <div>
            <p className="inline-flex items-center gap-2 font-pixel text-sm font-bold uppercase tracking-[0.18em] text-[#0000FF]">
              <span className="h-1.5 w-1.5 bg-[#0000FF]" />
              Tokenized stocks on Base
            </p>
            <h1 className="mt-4 text-[44px] font-semibold leading-[1.02] tracking-[-2px] md:text-[68px]">
              Doom scrolling, turned into
              <br />
              stock trading.
            </h1>
            <p className="mt-6 max-w-xl text-lg text-[#6F6F6F]">
              Swipe a feed of trending tokenized stocks on Base. See what is
              moving and what people are saying, then buy any amount in one tap.
            </p>
            <div className="mt-8 flex flex-wrap gap-4">
              <Link
                href="/feed"
                className="border border-[#0000FF] bg-[#0000FF] px-8 py-3.5 font-pixel text-lg font-bold uppercase tracking-wider text-white shadow-[5px_5px_0_#111111] transition-transform hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[3px_3px_0_#111111]"
              >
                Open the app
              </Link>
              <a
                href="#how"
                className="border border-[#111111] bg-white px-8 py-3.5 font-pixel text-lg font-bold uppercase tracking-wider text-[#111111] shadow-[5px_5px_0_#DDE3E9] hover:bg-[#f8f8f8]"
              >
                How it works
              </a>
            </div>
          </div>
          <div className="hidden md:block">
            <MockCard icon={ticks[0].icon} />
          </div>
        </div>
        <dl className="relative mx-auto grid max-w-5xl grid-cols-2 bg-white sm:grid-cols-4">
          {[
            ["24/7", "onchain markets"],
            ["Any", "amount you pick"],
            ["400+", "tokenized stocks"],
            ["1 tap", "approve + swap"],
          ].map(([n, l], i) => (
            <div
              key={l}
              className={`p-5 ${i > 0 ? "sm:border-l sm:border-[#DDE3E9]" : ""} ${i % 2 === 1 ? "border-l border-[#DDE3E9]" : ""} ${i > 1 ? "border-t border-[#DDE3E9] sm:border-t-0" : ""}`}
            >
              <dt className="font-pixel text-3xl font-black text-[#0000FF]">{n}</dt>
              <dd className="mt-1 text-xs uppercase tracking-wider text-[#787878]">{l}</dd>
            </div>
          ))}
        </dl>
      </section>

      <div className="marquee overflow-hidden py-4">
        <div className="marquee-track flex w-max gap-8 font-pixel text-base font-bold text-[#111111]">
          {[...ticks, ...ticks].map((k, i) => (
            <span key={i} className="flex items-center gap-2.5 rounded-none border border-[#DDE3E9] bg-white py-1 pl-1 pr-4">
              {k.icon ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={k.icon} alt="" className="h-7 w-7 rounded-none" />
              ) : (
                <span className="grid h-7 w-7 place-items-center rounded-none bg-[#0000FF] text-xs text-white">{k.t[0]}</span>
              )}
              ${k.t}
            </span>
          ))}
        </div>
      </div>

      <section id="how" className="bg-[#f8f8f8]">
        <div className="mx-auto max-w-5xl px-6 py-24">
          <p className={SEC_LABEL}>How it works</p>
          <h2 className={H2}>
            Three taps from feed
            <br />
            to onchain.
          </h2>
          <div className="relative mt-14 grid gap-8 md:grid-cols-3">
            <div className="absolute left-[16%] right-[16%] top-[3.2rem] hidden border-t-2 border-dashed border-[#0000FF]/30 md:block" aria-hidden />
            {STEPS.map((st, i) => (
              <Reveal key={st.n} delay={i * 120}>
                <div className="group relative h-full border border-[#111111] bg-white p-7 shadow-[6px_6px_0_#0000FF] transition-transform hover:-translate-x-0.5 hover:-translate-y-0.5">
                  <div className="flex items-start justify-between">
                    <span className="text-6xl font-semibold leading-none tracking-[-3px] text-[#0000FF]">{st.n}</span>
                    <StepArt n={st.n} />
                  </div>
                  <h3 className="mt-8 text-2xl font-semibold tracking-[-0.6px]">{st.title}</h3>
                  <p className="mt-3 text-[15px] leading-relaxed text-[#6F6F6F]">{st.body}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section id="features" className="mx-auto max-w-5xl px-6 py-24">
        <p className={SEC_LABEL}>Features</p>
        <h2 className={H2}>
          Why it is
          <br />
          different.
        </h2>
        <div className="mt-14 grid border-l border-t border-[#111111] sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((f, i) => (
            <Reveal key={f.title} delay={(i % 3) * 100}>
              <div className="group h-full border-b border-r border-[#111111] p-7 transition-colors hover:bg-[#0000FF] hover:text-white">
                <span className="grid h-11 w-11 place-items-center bg-[#0000FF] text-white transition-colors group-hover:bg-white group-hover:text-[#0000FF]">
                  <Glyph name={f.icon} />
                </span>
                <h3 className="mt-6 text-xl font-semibold tracking-[-0.5px]">{f.title}</h3>
                <p className="mt-2 text-[15px] leading-relaxed text-[#6F6F6F] transition-colors group-hover:text-white/85">{f.body}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="bg-[#f8f8f8]">
        <div className="mx-auto max-w-5xl px-6 py-24">
          <p className={SEC_LABEL}>Under the hood</p>
          <h2 className={H2}>
            Built on
            <br />
            open data.
          </h2>
          <p className="mt-5 max-w-xl text-lg text-[#6F6F6F]">
            Every card is assembled from public sources, so you can check the
            numbers yourself.
          </p>
          <dl className="mt-12 grid border-l border-t border-[#111111] bg-white sm:grid-cols-2 lg:grid-cols-4">
            {[
              ["Tokens", "Coinbase Tokenized Stocks API", "435 tokens, no key"],
              ["Prices", "GeckoTerminal DEX markets", "live, cached 5 min"],
              ["Reference", "Chainlink feeds", "with age shown"],
              ["Chatter", "Farcaster via Neynar", "top cast per stock"],
            ].map(([k, v, note]) => (
              <div key={k} className="border-b border-r border-[#111111] p-6">
                <dt className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-[#787878]">
                  <span className="h-2 w-2 bg-[#0000FF]" />
                  {k}
                </dt>
                <dd className="mt-4 text-lg font-semibold leading-snug tracking-[-0.4px]">{v}</dd>
                <p className="mt-2 text-sm text-[#787878]">{note}</p>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section id="faq" className="mx-auto max-w-3xl px-6 py-20">
        <Eyebrow>FAQs</Eyebrow>
        <h2 className={H2}>Questions</h2>
        <div className="mt-8 divide-y divide-[#DDE3E9] border-y border-[#DDE3E9]">
          {FAQ.map((f) => (
            <details key={f.q} className="group py-5">
              <summary className="cursor-pointer list-none font-medium marker:hidden">
                {f.q}
              </summary>
              <p className="mt-3 text-sm text-[#6F6F6F]">{f.a}</p>
            </details>
          ))}
        </div>
      </section>

      <section className="relative overflow-hidden bg-[#0000FF] text-white">
        <div className="pointer-events-none absolute inset-0 opacity-60" aria-hidden>
          <PixelBackground dark />
        </div>
        <div className="relative mx-auto max-w-5xl px-6 py-24">
          <Reveal>
            <p className="font-pixel text-sm font-bold uppercase tracking-[0.18em] text-white/70">
              Ready when you are
            </p>
            <h2 className="mt-4 max-w-3xl font-pixel text-3xl font-black uppercase leading-[1] tracking-wide md:text-5xl">
              Scroll the market.
              <br />
              <span className="bg-white px-2 text-[#0000FF]">Buy what is moving.</span>
            </h2>
            <p className="mt-6 max-w-xl text-lg text-white/80">
              Live prices, a 24h chart and the cast behind the move, one swipe
              at a time. One tap puts your amount into the stock on Base.
            </p>
            <div className="mt-8 flex flex-wrap gap-4">
              <Link
                href="/feed"
                className="btn-shimmer border border-white bg-white px-8 py-3.5 font-pixel text-lg font-bold uppercase tracking-wider text-[#0000FF] shadow-[5px_5px_0_#111111] transition-transform hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[3px_3px_0_#111111]"
              >
                Open the app
              </Link>
              <a
                href="#how"
                className="border border-white px-8 py-3.5 font-pixel text-lg font-bold uppercase tracking-wider text-white shadow-[5px_5px_0_rgba(255,255,255,0.25)] hover:bg-white/10"
              >
                How it works
              </a>
            </div>
          </Reveal>
          <dl className="mt-14 grid grid-cols-2 border border-white/40 sm:grid-cols-4">
            {[
              ["Any", "amount you pick"],
              ["24/7", "onchain markets"],
              ["400+", "tokenized stocks"],
              ["1 tap", "approve + swap"],
            ].map(([n, l], i) => (
              <div
                key={l}
                className={`p-5 ${i > 0 ? "sm:border-l sm:border-white/40" : ""} ${i % 2 === 1 ? "border-l border-white/40 sm:border-l" : ""} ${i > 1 ? "border-t border-white/40 sm:border-t-0" : ""}`}
              >
                <dt className="font-pixel text-3xl font-black">{n}</dt>
                <dd className="mt-1 text-xs uppercase tracking-wider text-white/70">{l}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <Footer />
    </div>
  );
}
