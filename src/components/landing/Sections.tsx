import Link from "next/link";
import { FarcasterMark, XMark } from "@/components/Brands";
import { Mascot, type MascotKind } from "@/components/landing/Mascot";
import { Logo } from "@/components/Logo";
import type { Tick } from "@/components/landing/Hero";

const SEC = "text-xs font-semibold uppercase tracking-[0.22em] text-[#0000FF]";
const H2 = "mt-3 text-[32px] font-medium leading-[1.1] tracking-[-1px] md:text-[48px] md:tracking-[-1.6px]";

// ---- Why it holds: bento ----
const SVG = { fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };

function Stat({ k, v, light }: { k: string; v: string; light?: boolean }) {
  return (
    <div className={`rounded-2xl px-3.5 py-2.5 ${light ? "bg-white/15 ring-1 ring-white/25" : "bg-white ring-1 ring-black/5"}`}>
      <p className={`text-[11px] font-semibold uppercase tracking-[0.16em] ${light ? "text-white/70" : "text-[#8e8d88]"}`}>{k}</p>
      <p className={`mt-0.5 text-[15px] font-semibold tracking-[-0.2px] ${light ? "text-white" : "text-[#17171a]"}`}>{v}</p>
    </div>
  );
}

/** Account -> weighted stocks -> basket, drawn as one small diagram. */
function CopyDiagram({ ticks }: { ticks: Tick[] }) {
  const rows: [number, string][] = [[0, "46%"], [1, "31%"], [2, "23%"]];
  return (
    <div className="relative flex items-center gap-3 rounded-[22px] bg-white/15 p-4 ring-1 ring-white/30 backdrop-blur-md">
      <div className="flex flex-col items-center gap-1.5">
        <span className="grid h-12 w-12 place-items-center rounded-full bg-white text-[#0000ff]">
          <svg viewBox="0 0 24 24" className="h-6 w-6" aria-hidden><circle cx="12" cy="8.5" r="3.6" {...SVG} /><path d="M4.5 20c.8-4 3.8-6 7.5-6s6.7 2 7.5 6" {...SVG} /></svg>
        </span>
        <span className="text-[11px] font-medium text-white/85">@account</span>
        <span className="rounded-full bg-white/20 px-2 py-0.5 text-[10px] font-semibold text-white">7 days</span>
      </div>
      <svg viewBox="0 0 48 24" className="h-6 w-12 shrink-0 text-white/80" aria-hidden><path d="M2 12h38m-7-7 7 7-7 7" {...SVG} /></svg>
      <ul className="flex min-w-0 flex-1 flex-col gap-1.5">
        {rows.map(([i, w]) => (
          <li key={i} className="flex items-center gap-2 rounded-xl bg-white/90 px-2.5 py-1.5 text-[#17171a]">
            {/* eslint-disable-next-line @next/next/no-img-element -- small token icon */}
            {ticks[i]?.icon ? <img src={ticks[i].icon!} alt="" className="h-6 w-6 rounded-md" /> : <span className="h-6 w-6 rounded-md bg-[#eef1ff]" />}
            <span className="flex-1 text-sm font-bold">{ticks[i]?.t}</span>
            <span className="text-xs font-semibold text-[#55544f]">{w}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Seven days of mentions as dots: bigger dot, more posts that day. Illustrative. */
function WeekTimeline() {
  const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  const mentions = [2, 5, 3, 7, 4, 1, 6];
  return (
    <div className="relative rounded-[22px] bg-white/15 p-4 ring-1 ring-white/30 backdrop-blur-md">
      <div className="flex items-center justify-between text-white">
        <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-white/75">Posts about stocks, last 7 days</p>
        <p className="text-xs font-semibold">{mentions.reduce((a, b) => a + b, 0)} total</p>
      </div>
      <svg viewBox="0 0 280 96" className="mt-3 w-full" aria-hidden>
        <path d={mentions.map((m, i) => `${i ? "L" : "M"}${20 + i * 40} ${60 - m * 5}`).join(" ")} fill="none" stroke="#fff" strokeOpacity="0.55" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        {mentions.map((m, i) => (
          <g key={i}>
            <circle cx={20 + i * 40} cy={60 - m * 5} r={3 + m * 0.9} fill="#fff" />
            <text x={20 + i * 40} y="90" textAnchor="middle" fontSize="10" fill="#fff" fillOpacity="0.8" fontFamily="system-ui, sans-serif">{days[i]}</text>
          </g>
        ))}
      </svg>
      <p className="mt-1 text-[11px] text-white/70">Example shape. More mentions, bigger weight in the basket.</p>
    </div>
  );
}

export function Bento({ ticks }: { ticks: Tick[] }) {
  return (
    <section id="why" aria-label="Why it holds" className="mx-auto max-w-[1200px] px-4 pb-24 md:px-8 md:pb-[140px] xl:px-0">
      <div className="mx-auto mb-12 max-w-[720px] text-center">
        <p className={SEC}>Why it holds</p>
        <h2 className={H2}>A basket you can read, copy and verify.</h2>
      </div>
      <div className="grid gap-4 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
        {/* Copy any basket */}
        <article className="relative flex flex-col justify-between gap-6 overflow-hidden rounded-[32px] bg-[linear-gradient(160deg,#0000ff,#4f7bff_60%,#b9ccff)] p-5 md:p-7">
          <div aria-hidden className="absolute -right-10 -top-10 h-56 w-56 rounded-full bg-white/25 blur-2xl" />
          <div className="relative flex flex-col gap-4">
            <CopyDiagram ticks={ticks} />
            <WeekTimeline />
          </div>
          <div className="relative flex flex-col gap-3">
            <div className="flex flex-col gap-1.5 rounded-[22px] bg-white/80 p-5 ring-1 ring-white/90 backdrop-blur-[18px]">
              <h3 className="text-xl font-semibold tracking-[-0.3px]">Copy any account&apos;s basket</h3>
              <p className="text-[15px] leading-normal text-[#55544f]">
                One tap rebuilds your basket from the stocks an account posted about in the last 7 days, weighted by how often.
              </p>
            </div>
            <div className="grid grid-cols-3 gap-2">
              <Stat k="Window" v="7 days" />
              <Stat k="Weighted by" v="Mentions" />
              <Stat k="Max stocks" v="6" />
            </div>
          </div>
        </article>

        <div className="grid gap-4">
          <div className="grid gap-4 md:grid-cols-[minmax(0,1fr)_minmax(0,0.8fr)]">
            {/* $0 held */}
            <article className="flex flex-col justify-between gap-6 rounded-[28px] bg-[#f5f4f0] p-6 md:p-7">
              <div className="flex items-start justify-between gap-3">
                <h3 className="text-[15px] text-[#55544f]">Funds we hold for you</h3>
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-white text-[#0000ff] ring-1 ring-black/5">
                  <svg viewBox="0 0 24 24" className="h-6 w-6" aria-hidden><rect x="3.5" y="8" width="17" height="12" rx="2.5" {...SVG} /><path d="M7 8V6.5a2.5 2.5 0 0 1 2.5-2.5h5A2.5 2.5 0 0 1 17 6.5V8" {...SVG} /><circle cx="12" cy="14" r="1.6" {...SVG} /></svg>
                </span>
              </div>
              <div className="flex flex-col gap-3">
                <p className="text-[56px] font-semibold leading-none tracking-[-2.2px] md:text-[64px]">$0</p>
                <p className="max-w-[320px] text-[15px] leading-normal text-[#55544f]">
                  Baskets are bought from your own wallet. Stock Reels never takes custody, and every buy needs your confirmation.
                </p>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <Stat k="Custody" v="Yours" />
                <Stat k="Confirms" v="Every buy" />
              </div>
            </article>

            {/* 1 confirmation */}
            <article className="flex flex-col justify-between gap-5 rounded-[28px] bg-[#0000ff] p-6 md:p-7">
              <div className="flex items-start justify-between gap-3">
                <h3 className="text-[15px] font-medium text-white">Confirmations per basket</h3>
                <span className="shrink-0 whitespace-nowrap rounded-full bg-white/15 px-2.5 py-1 text-[11px] font-semibold text-white ring-1 ring-white/25">Example</span>
              </div>

              {/* before / after */}
              <div className="flex flex-col gap-2.5">
                <div className="rounded-2xl bg-white/10 p-3 ring-1 ring-white/15">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-white/70">One by one</p>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {["Approve", ...ticks.slice(0, 3).map((t) => `Swap ${t.t}`)].map((l) => (
                      <span key={l} className="rounded-full bg-white/20 px-2.5 py-1 text-[11px] font-semibold text-white">{l}</span>
                    ))}
                  </div>
                  <p className="mt-2 text-xs font-semibold text-white/80">4 wallet prompts</p>
                </div>
                <div className="flex justify-center text-white/70" aria-hidden>
                  <svg viewBox="0 0 24 24" className="h-5 w-5"><path d="M12 4v15m-6-6 6 6 6-6" {...SVG} /></svg>
                </div>
                <div className="rounded-2xl bg-white p-3 text-[#17171a] shadow-[0_10px_30px_rgba(0,0,80,0.25)]">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#0000ff]">Stock Reels batch</p>
                  <div className="mt-2 flex items-center gap-2">
                    <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-emerald-100 text-emerald-700">
                      <svg viewBox="0 0 16 16" className="h-4 w-4" aria-hidden><path d="m3.5 8.5 3 3 6-7" {...SVG} /></svg>
                    </span>
                    <p className="text-sm font-semibold leading-tight">Approve + 3 swaps in one request</p>
                  </div>
                  <p className="mt-2 text-xs font-semibold text-[#0000ff]">1 wallet prompt</p>
                </div>
              </div>

              <div className="flex items-end gap-4">
                <p className="text-[72px] font-semibold leading-[0.8] tracking-[-3px] text-[#fafaf9]">1</p>
                <p className="pb-1 text-sm leading-snug text-white/90">Approvals and every swap are batched into one wallet prompt.</p>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <Stat light k="Standard" v="EIP-5792" />
                <Stat light k="Order" v="In sequence" />
              </div>
              <p className="text-xs leading-snug text-white/65">Wallets without batching ask once per transaction. Calls run in order and are not atomic.</p>
            </article>
          </div>

          {/* exact approvals */}
          <article className="relative grid gap-5 overflow-hidden rounded-[28px] bg-[linear-gradient(180deg,#1f4dff,#6f98ff)] p-6 md:grid-cols-[minmax(0,1fr)_minmax(0,0.9fr)] md:p-7">
            <div aria-hidden className="absolute -right-8 -top-8 h-40 w-40 rounded-full bg-white/20 blur-2xl" />
            <div className="relative flex flex-col justify-between gap-5">
              <h3 className="text-[15px] font-medium text-white">Exact approvals only</h3>
              <p className="text-[19px] font-semibold leading-[1.25] tracking-[-0.4px] text-[#fafaf9] md:text-[22px]">
                We approve exactly what a basket spends. No unlimited allowances, and a safety cap on every buy.
              </p>
              <div className="grid grid-cols-3 gap-2">
                <Stat light k="Allowance" v="Exact" />
                <Stat light k="Min leg" v="$0.50" />
                <Stat light k="Cap" v="Per buy" />
              </div>
            </div>
            {/* exact vs unlimited */}
            <div className="relative flex flex-col justify-center gap-3 rounded-[22px] bg-white/90 p-4 text-[#17171a]">
              {[
                { label: "Unlimited allowance", w: "100%", bad: true },
                { label: "Stock Reels basket", w: "22%", bad: false },
              ].map((r) => (
                <div key={r.label} className="flex flex-col gap-1.5">
                  <div className="flex items-center justify-between text-xs font-semibold">
                    <span className={r.bad ? "text-[#8e8d88] line-through" : ""}>{r.label}</span>
                    <svg viewBox="0 0 16 16" className={`h-4 w-4 ${r.bad ? "text-rose-500" : "text-emerald-600"}`} aria-hidden>
                      {r.bad ? <path d="m4 4 8 8M12 4l-8 8" {...SVG} /> : <path d="m3.5 8.5 3 3 6-7" {...SVG} />}
                    </svg>
                  </div>
                  <div className="h-2.5 overflow-hidden rounded-full bg-[#eee]">
                    <span className={`block h-full rounded-full ${r.bad ? "bg-rose-300" : "bg-[#0000ff]"}`} style={{ width: r.w }} />
                  </div>
                </div>
              ))}
              <p className="text-[11px] text-[#8e8d88]">Illustration of allowance size.</p>
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}

// ---- How it works ----
const STEPS = [
  { t: "Scroll your feed", b: "Farcaster and X posts side by side. Every $TICKER is priced inline with its 24h move." },
  { t: "Watch it fill", b: "Stocks you read drop into your basket, weighted by how much people talk about them. Pin or drop any of them." },
  { t: "Copy a basket", b: "Tap Copy basket on any post to rebuild yours from what that account posted about this week." },
  { t: "Buy it, then share it", b: "One confirmation swaps USDC into every stock on Base. Share a link that opens the same basket for anyone." },
];

function Visual({ n, ticks }: { n: number; ticks: Tick[] }) {
  const card = "w-full max-w-[420px] rounded-[24px] bg-white p-5 shadow-[0_18px_50px_rgba(10,20,80,0.12)] ring-1 ring-black/5";
  const icon = (i: number) =>
    // eslint-disable-next-line @next/next/no-img-element -- small token icon
    ticks[i]?.icon ? <img src={ticks[i].icon!} alt="" className="h-9 w-9 rounded-xl" /> : <span className="h-9 w-9 rounded-xl bg-[#eef1ff]" />;
  if (n === 0)
    return (
      <div className={card}>
        <div className="flex items-center gap-2 text-xs text-[#8e8d88]"><span className="grid h-7 w-7 place-items-center rounded-full bg-black text-white"><XMark className="h-3.5 w-3.5" /></span>@macro · 4m</div>
        <p className="mt-3 text-[15px]">Watching <b className="text-[#0000FF]">$NVDA</b> into the open.</p>
        <div className="mt-3 inline-flex items-center gap-2 rounded-full border border-[#e4e2dd] px-3 py-1.5 text-sm"><b>NVDA</b><span className="text-[#55544f]">live price</span><span className="text-emerald-600">▲</span><span className="text-[#8e8d88]">+ basket</span></div>
      </div>
    );
  if (n === 1)
    return (
      <div className={card}>
        <p className="text-3xl font-semibold tracking-tight">$5.00 <span className="text-sm font-normal text-[#8e8d88]">across 3 stocks</span></p>
        <div className="mt-3 flex h-1.5 overflow-hidden rounded-full bg-[#eee]"><span className="w-[34%] bg-[#5b6bff]" /><span className="w-[33%] bg-[#34d399]" /><span className="w-[33%] bg-[#f5b942]" /></div>
        <ul className="mt-4 space-y-2">{[0, 1, 2].map((i) => <li key={i} className="flex items-center gap-3 rounded-xl border border-[#eee] p-2.5">{icon(i)}<span className="flex-1 text-base font-bold">{ticks[i]?.t}</span><span className="text-sm">$1.66</span></li>)}</ul>
      </div>
    );
  if (n === 2)
    return (
      <div className={card}>
        <div className="flex items-center justify-between"><div className="flex items-center gap-2 text-sm"><span className="h-8 w-8 rounded-full bg-[#0000ff]/70" /><b>Sample Trader</b></div><span className="rounded-full bg-[#17171a] px-3 py-1.5 text-xs font-semibold text-white">Copy basket</span></div>
        <p className="mt-3 text-sm text-[#55544f]">Basket copied from this account&apos;s last 7 days of posts.</p>
        <div className="mt-3 flex flex-wrap gap-2">{ticks.slice(0, 4).map((k) => <span key={k.t} className="rounded-full bg-[#eef1ff] px-3 py-1 text-xs font-semibold text-[#0000ff]">${k.t}</span>)}</div>
      </div>
    );
  return (
    <div className={card}>
      <span className="rounded-full bg-emerald-100 px-3 py-1.5 text-xs font-semibold text-emerald-700">Basket bought</span>
      <p className="mt-3 text-[15px]">View on Basescan, or share it:</p>
      <div className="mt-3 grid grid-cols-3 gap-2 text-center text-xs font-semibold">{[["Farcaster", <FarcasterMark key="f" className="h-4 w-4" />], ["X", <XMark key="x" className="h-3.5 w-3.5" />], ["Telegram", null]].map(([s, ic]) => <span key={s as string} className="flex items-center justify-center gap-1.5 rounded-xl border border-[#e4e2dd] py-2">{ic}{s as string}</span>)}</div>
    </div>
  );
}

export function Steps({ ticks }: { ticks: Tick[] }) {
  return (
    <section id="how" aria-labelledby="how-title" className="mx-auto max-w-[1200px] px-4 pb-24 md:px-8 md:pb-[140px] xl:px-0">
      <div className="mx-auto flex max-w-[720px] flex-col items-center gap-3.5 pb-12 text-center">
        <p className={SEC}>How it works</p>
        <h2 id="how-title" className="text-[32px] font-medium leading-[1.1] tracking-[-1px] md:text-[44px] md:tracking-[-1.4px]">From feed to onchain in four steps</h2>
        <p className="max-w-[560px] text-base leading-normal text-[#55544f] md:text-[17px]">Reading is the signal. Your basket follows what you actually scroll past.</p>
      </div>
      <ol className="flex flex-col gap-10 md:gap-6">
        {STEPS.map((s, i) => (
          <li key={s.t} className="grid items-center gap-6 md:grid-cols-2 md:gap-12">
            <div className={`grid min-h-[300px] place-items-center rounded-[28px] bg-[linear-gradient(160deg,#eef1ff,#dbe4ff)] p-6 ${i % 2 === 1 ? "md:order-2" : ""}`}>
              <Visual n={i} ticks={ticks} />
            </div>
            <div className="flex flex-col gap-4">
              <span className="grid size-10 place-items-center rounded-full bg-[#e3ebff] text-[15px] font-semibold text-[#0000ff]">{String(i + 1).padStart(2, "0")}</span>
              <h3 className="text-[28px] font-semibold leading-[1.1] tracking-[-0.8px] md:text-[36px] md:tracking-[-1.1px]">{s.t}</h3>
              <p className="max-w-[460px] text-base leading-relaxed text-[#55544f] md:text-[17px]">{s.b}</p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}

// ---- Four ways to fill a basket ----
const PERSONAS: {
  kind: MascotKind; name: string; q: string; label: string; value: string; href: string; tone: "light" | "blue";
}[] = [
  { kind: "scout", name: "Cashtag basket", q: "What is everyone saying about the stocks moving today?", label: "Source", value: "Farcaster + X search", href: "/desk", tone: "light" },
  { kind: "follower", name: "Following basket", q: "What are the accounts I follow posting about?", label: "Source", value: "Accounts you follow", href: "/desk", tone: "blue" },
  { kind: "copycat", name: "Copy basket", q: "What did this account post about this week?", label: "Window", value: "Last 7 days", href: "/desk", tone: "blue" },
  { kind: "sharer", name: "Shared basket", q: "What did my friend just buy?", label: "Opens as", value: "A mini app link", href: "/basket?t=NVDA:5,TSLA:3", tone: "light" },
];

export function Personas() {
  return (
    <section id="baskets" aria-labelledby="baskets-title" className="mx-auto max-w-[1200px] px-4 pb-24 md:px-8 md:pb-[140px] xl:px-0">
      <div className="flex flex-col gap-3.5 pb-10 md:flex-row md:items-start md:justify-between md:gap-12 md:pb-12">
        <h2 id="baskets-title" className="max-w-[620px] text-[32px] font-medium leading-[1.1] tracking-[-1px] md:text-[44px] md:tracking-[-1.4px]">
          Four ways to fill a basket
        </h2>
        <p className="max-w-[340px] text-base leading-normal text-[#55544f] md:pt-2 md:text-[15px]">
          One basket, built from whatever you are reading. You still pick the amount and confirm the buy.
        </p>
      </div>
      <ul className="grid gap-4 md:grid-cols-2">
        {PERSONAS.map((p) => {
          const light = p.tone === "light";
          return (
            <li key={p.name}>
              <Link
                href={p.href}
                className={`group flex h-[200px] overflow-hidden rounded-[28px] transition-transform duration-150 active:scale-[0.99] md:h-[280px] ${light ? "bg-[#f5f4f0]" : "bg-[linear-gradient(150deg,#0000ff,#3d63ff)]"}`}
              >
                <span aria-hidden className="relative grid h-full w-[38%] shrink-0 place-items-center bg-[linear-gradient(180deg,#6f98ff,#cfdcff)] md:w-[192px]">
                  <span className="absolute inset-x-0 bottom-0 h-1/3 bg-white/30 blur-xl" />
                  <Mascot kind={p.kind} className="relative w-[88%] max-w-[150px] transition-transform duration-300 [@media(hover:hover)_and_(pointer:fine)]:group-hover:scale-[1.05]" />
                </span>
                <span className="flex min-w-0 flex-1 flex-col justify-between p-5 md:p-6">
                  <span className="flex flex-col gap-2">
                    <span className={`text-xl font-semibold tracking-[-0.4px] md:text-2xl ${light ? "text-[#17171a]" : "text-white"}`}>{p.name}</span>
                    <span className={`text-sm leading-normal md:text-base ${light ? "text-[#55544f]" : "text-white/85"}`}>{p.q}</span>
                  </span>
                  <span className="flex items-end justify-between gap-3">
                    <span className="flex flex-col gap-0.5">
                      <span className={`text-[13px] ${light ? "text-[#55544f]" : "text-white/75"}`}>{p.label}</span>
                      <span className={`text-lg font-semibold ${light ? "text-[#17171a]" : "text-white"}`}>{p.value}</span>
                    </span>
                    <span className="grid size-9 place-items-center rounded-full bg-white/90 text-[#17171a] transition-transform duration-200 [@media(hover:hover)_and_(pointer:fine)]:group-hover:-translate-y-0.5 [@media(hover:hover)_and_(pointer:fine)]:group-hover:translate-x-0.5">
                      <svg viewBox="0 0 16 16" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M4 12 12 4M5.5 4H12v6.5" /></svg>
                    </span>
                  </span>
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

// ---- Under the hood ----
type Item = { icon: string; k: string; v: string; note: string };
const STACK: { title: string; blurb: string; items: Item[] }[] = [
  {
    title: "Market data",
    blurb: "Public sources you can check yourself.",
    items: [
      { icon: "coin", k: "Tokens", v: "Coinbase Tokenized Stocks API", note: "400+ tokens, no key" },
      { icon: "chart", k: "Prices", v: "GeckoTerminal DEX markets", note: "live, cached 5 min" },
      { icon: "shield", k: "Reference", v: "Chainlink feeds", note: "with age shown" },
    ],
  },
  {
    title: "Social feeds",
    blurb: "Read-only. Nothing is posted for you.",
    items: [
      { icon: "farcaster", k: "Farcaster", v: "Neynar API and Mini App SDK", note: "feed, search, wallet" },
      { icon: "x", k: "X", v: "X API v2", note: "cashtag and account search" },
      { icon: "eye", k: "Access", v: "Public posts only", note: "no login stored" },
    ],
  },
  {
    title: "Onchain",
    blurb: "Your wallet signs every buy.",
    items: [
      { icon: "swap", k: "Execution", v: "Velora aggregator on Base", note: "approve and swap in one batch" },
      { icon: "tag", k: "Attribution", v: "Base Builder Codes (ERC-8021)", note: "on every swap" },
      { icon: "wallet", k: "Wallet", v: "Your own, via Farcaster or browser", note: "we never hold funds" },
    ],
  },
];

function StackIcon({ name }: { name: string }) {
  if (name === "farcaster") return <FarcasterMark className="h-9 w-9" />;
  if (name === "x") return <span className="grid h-9 w-9 place-items-center rounded-[10px] bg-black text-white"><XMark className="h-[18px] w-[18px]" /></span>;
  const p = { fill: "none", stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  return (
    <span className="grid h-9 w-9 place-items-center rounded-[10px] bg-[#eef1ff] text-[#0000ff]">
      <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" aria-hidden>
        {name === "coin" && (<><circle cx="12" cy="12" r="8.5" {...p} /><path d="M12 7.5v9M9.5 9.5c0-1 1-1.6 2.5-1.6s2.5.6 2.5 1.6-1 1.4-2.5 1.6-2.5.6-2.5 1.6 1 1.6 2.5 1.6 2.5-.6 2.5-1.6" {...p} /></>)}
        {name === "chart" && (<path d="M3.5 17.5 9 12l3.5 3.5 8-8M15.5 7.5h5v5" {...p} />)}
        {name === "shield" && (<><path d="M12 3.5 5 6v5.5c0 4.2 2.8 7.2 7 9 4.2-1.8 7-4.8 7-9V6z" {...p} /><path d="m9 12 2.2 2.2L15.5 10" {...p} /></>)}
        {name === "eye" && (<><path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z" {...p} /><circle cx="12" cy="12" r="2.6" {...p} /></>)}
        {name === "swap" && (<path d="M4 8h14l-3-3M20 16H6l3 3" {...p} />)}
        {name === "tag" && (<><path d="M3.5 12.2V4.5a1 1 0 0 1 1-1h7.7L21 12.3a1 1 0 0 1 0 1.4l-7.3 7.3a1 1 0 0 1-1.4 0z" {...p} /><circle cx="8" cy="8" r="1.3" {...p} /></>)}
        {name === "wallet" && (<><path d="M4 7.5A2.5 2.5 0 0 1 6.5 5H18v3" {...p} /><rect x="3.5" y="8" width="17" height="11.5" rx="2.5" {...p} /><circle cx="16.5" cy="13.8" r="1.1" {...p} /></>)}
      </svg>
    </span>
  );
}

export function Stack() {
  return (
    <section id="stack" aria-label="Under the hood" className="bg-[#f5f4f0]">
      <div className="mx-auto max-w-[1200px] px-4 py-24 md:px-8 xl:px-0">
        <div className="flex flex-col gap-3.5 md:flex-row md:items-end md:justify-between md:gap-12">
          <div>
            <p className={SEC}>Under the hood</p>
            <h2 className={H2}>Built on open data.</h2>
          </div>
          <p className="max-w-[380px] text-base leading-normal text-[#55544f]">
            Every price, post and trade comes from a public source, so you can check the numbers yourself.
          </p>
        </div>
        <div className="mt-12 grid gap-4 lg:grid-cols-3">
          {STACK.map((g) => (
            <div key={g.title} className="flex flex-col gap-3 rounded-[28px] bg-white p-3 ring-1 ring-black/5">
              <div className="px-3 pb-1 pt-3">
                <h3 className="text-xl font-semibold tracking-[-0.4px]">{g.title}</h3>
                <p className="mt-1 text-sm text-[#8e8d88]">{g.blurb}</p>
              </div>
              {g.items.map((it) => (
                <dl key={it.k} className="flex items-start gap-3.5 rounded-[20px] bg-[#f5f4f0] p-4">
                  <StackIcon name={it.icon} />
                  <div className="min-w-0">
                    <dt className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#8e8d88]">{it.k}</dt>
                    <dd className="mt-1 text-[15px] font-semibold leading-snug tracking-[-0.2px]">{it.v}</dd>
                    <p className="mt-0.5 text-[13px] text-[#8e8d88]">{it.note}</p>
                  </div>
                </dl>
              ))}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ---- FAQ ----
const FAQ = [
  ["What am I buying?", "Coinbase-issued tokenized stocks on Base. Each token represents a beneficial interest in shares held by a custodian, and the share-to-token ratio can change over time for corporate actions."],
  ["Do you hold my funds?", "No. Baskets are bought from your own wallet. You confirm every buy, and we approve only the exact amount a basket spends."],
  ["Who can use it?", "Coinbase tokenized stocks are only for persons in eligible jurisdictions outside the U.S. The app asks you to confirm before every buy."],
  ["Is this financial advice?", "No. Stock Reels is an experimental project. Prices can move fast, thin markets can have wide spreads, and you can lose what you put in."],
  ["Where do prices come from?", "Onchain DEX markets. The buy flow uses a live swap quote route. Chainlink and Coinbase reference values are shown for comparison when available."],
];

export function Faq() {
  return (
    <section id="faq" className="mx-auto max-w-3xl px-4 py-24 md:px-6">
      <p className={SEC}>FAQs</p>
      <h2 className={H2}>Questions</h2>
      <div className="mt-8 divide-y divide-[#e4e2dd] border-y border-[#e4e2dd]">
        {FAQ.map(([q, a]) => (
          <details key={q} className="group py-5">
            <summary className="flex cursor-pointer list-none items-center justify-between font-medium marker:hidden">
              {q}
              <span className="text-[#8e8d88] transition-transform group-open:rotate-45">+</span>
            </summary>
            <p className="mt-3 text-sm leading-relaxed text-[#55544f]">{a}</p>
          </details>
        ))}
      </div>
    </section>
  );
}

// ---- Finale + footer ----
const COLS = [
  { title: "Product", links: [["Open the Desk", "/desk"], ["Reels feed", "/feed"], ["How it works", "#how"]] },
  { title: "Built on", links: [["Base", "https://base.org"], ["Tokenized Stocks", "https://docs.base.org/sdks/tokenized-stocks/overview"], ["Farcaster", "https://farcaster.xyz"]] },
  { title: "Data", links: [["GeckoTerminal", "https://www.geckoterminal.com"], ["Chainlink", "https://chain.link"], ["Neynar", "https://neynar.com"]] },
];

export function Finale() {
  return (
    <footer className="relative isolate overflow-hidden">
      <div aria-hidden className="absolute inset-0 -z-20 bg-[linear-gradient(180deg,#fdfdfc_0%,#cfdcff_14%,#6f98ff_34%,#1f4dff_62%,#0000ff_100%)]" />
      <div aria-hidden className="absolute -left-[10%] top-[24%] -z-10 h-40 w-[50%] rounded-full bg-white/30 blur-3xl" />
      <div aria-hidden className="absolute -right-[8%] top-[34%] -z-10 h-48 w-[45%] rounded-full bg-white/25 blur-3xl" />
      <div className="mx-auto flex max-w-[960px] flex-col items-center gap-5 px-4 pb-24 pt-[300px] text-center md:pb-[100px] md:pt-[440px]">
        <h2 className="font-display text-[44px] font-extrabold leading-[1.02] tracking-[-0.035em] text-white [filter:drop-shadow(0_2px_12px_rgba(0,0,80,0.25))] md:text-[72px]">
          Your feed <span className="font-accent text-[1.06em] font-normal italic tracking-[-0.01em]">is your basket.</span>
        </h2>
        <p className="max-w-[460px] text-base leading-normal text-white/90 md:text-lg">Scroll, copy, buy. Built on Base with tokenized stocks.</p>
        <div className="flex flex-wrap justify-center gap-3 pt-2">
          <Link href="/desk" className="rounded-full bg-white px-7 py-3.5 text-[15px] font-semibold text-[#0000ff] shadow-[0_10px_30px_rgba(0,0,80,0.25)]">Open the Desk</Link>
          <Link href="/feed" className="rounded-full bg-white/15 px-7 py-3.5 text-[15px] font-semibold text-white ring-1 ring-white/40 backdrop-blur">Swipe the Reels</Link>
        </div>
      </div>
      <div className="mx-auto flex max-w-[1200px] flex-col gap-10 px-4 pb-12 text-white md:px-8 xl:px-0">
        <div className="flex flex-col justify-between gap-10 md:flex-row">
          <div className="flex flex-col gap-3">
            <span className="flex items-center gap-2.5"><Logo size={36} /><span className="text-xl font-semibold tracking-tight">Stock Reels</span></span>
            <p className="text-sm text-white/85">Your feed is your basket.</p>
          </div>
          <nav aria-label="Footer" className="flex gap-12 md:gap-16">
            {COLS.map((c) => (
              <div key={c.title} className="flex flex-col gap-3">
                <h3 className="text-sm font-semibold">{c.title}</h3>
                <ul className="flex flex-col gap-3">
                  {c.links.map(([label, href]) => (
                    <li key={label}>
                      <a href={href} {...(href.startsWith("http") ? { target: "_blank", rel: "noreferrer" } : {})} className="text-sm text-white/85 transition-colors hover:text-white">{label}</a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>
        </div>
        <p className="max-w-3xl border-t border-white/25 pt-6 text-xs leading-relaxed text-white/75">
          Stock Reels is an experimental project, not financial, investment, legal or tax advice, and not an offer or solicitation
          to buy any security. Coinbase tokenized stocks are only available to persons in eligible jurisdictions outside the U.S.
          Participation is at your own risk.
        </p>
      </div>
    </footer>
  );
}
