import Link from "next/link";
import { XMark } from "@/components/Brands";
import { Parallax } from "@/components/landing/Parallax";
import { Words } from "@/components/landing/Words";

export type Tick = { t: string; icon: string | null };

// Glass coins around the headline: position in % of the hero, size in px.
const COINS = [
  { i: 0, left: "8%", top: "26%", size: 104, depth: 0.6 },
  { i: 1, left: "18%", top: "50%", size: 76, depth: 0.9 },
  { i: 4, left: "3%", top: "46%", size: 48, depth: 0.3, blur: true },
  { i: 2, left: "80%", top: "22%", size: 116, depth: 0.7 },
  { i: 3, left: "75%", top: "52%", size: 84, depth: 1 },
  { i: 5, left: "90%", top: "42%", size: 54, depth: 0.35, blur: true },
];

function Coin({ tick, size, blur }: { tick: Tick; size: number; blur?: boolean }) {
  return (
    <div
      className={`lp-bob grid place-items-center rounded-full bg-white/20 shadow-[0_12px_40px_rgba(0,10,120,0.25),inset_0_1px_0_rgba(255,255,255,0.7)] ring-1 ring-white/50 backdrop-blur-md ${blur ? "blur-[2px]" : ""}`}
      style={{ width: size, height: size, animationDelay: `${(size % 7) * 0.2}s` }}
    >
      {tick.icon ? (
        // eslint-disable-next-line @next/next/no-img-element -- token icon
        <img src={tick.icon} alt="" draggable={false} className="rounded-full object-cover" style={{ width: size * 0.62, height: size * 0.62 }} />
      ) : (
        <span className="font-black text-white" style={{ fontSize: size * 0.3 }}>{tick.t}</span>
      )}
    </div>
  );
}

// Mini UI tiles that drift under the hero. Illustrative, not live data.
function Tile({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex h-[168px] w-[248px] shrink-0 flex-col justify-between rounded-[24px] bg-white/85 p-4 text-[#17171a] shadow-[0_18px_50px_rgba(0,10,120,0.18)] ring-1 ring-white/70 backdrop-blur-xl md:h-[190px] md:w-[290px] md:p-5">
      {children}
    </div>
  );
}

// eslint-disable-next-line @next/next/no-img-element -- small token icon
const Ico = ({ src, className }: { src?: string | null; className: string }) => src ? <img src={src} alt="" className={`${className} rounded-xl`} /> : <span className={`${className} rounded-xl bg-[#eef1ff]`} />;

const Chip = ({ t, up = true }: { t: string; up?: boolean }) => (
  <span className="inline-flex items-center gap-1.5 rounded-full bg-[#eef1ff] px-2.5 py-1 text-xs font-semibold text-[#0000FF]">
    ${t}
    <span className={up ? "text-emerald-600" : "text-rose-500"}>{up ? "▲" : "▼"}</span>
  </span>
);

function TileRow({ ticks }: { ticks: Tick[] }) {
  const ic = (n: number) => ticks[n]?.icon;
  return (
    <>
      <Tile>
        <div className="flex items-center gap-2 text-xs text-[#8e8d88]"><span className="grid h-6 w-6 place-items-center rounded-full bg-black text-white"><XMark className="h-3 w-3" /></span>@macro · 4m</div>
        <p className="text-[15px] leading-snug">Rotation into <b className="text-[#0000FF]">$NVDA</b> and <b className="text-[#0000FF]">$TSLA</b> continues.</p>
        <div className="flex gap-2"><Chip t="NVDA" /><Chip t="TSLA" up={false} /></div>
      </Tile>
      <Tile>
        <p className="text-xs font-semibold uppercase tracking-wider text-[#8e8d88]">Your basket</p>
        <p className="text-3xl font-semibold tracking-tight">$10.00</p>
        <div className="flex h-2 overflow-hidden rounded-full bg-[#eee]"><span className="w-[45%] bg-[#0000FF]" /><span className="w-[30%] bg-[#34d399]" /><span className="w-[25%] bg-[#f5b942]" /></div>
      </Tile>
      <Tile>
        <p className="text-xs font-semibold uppercase tracking-wider text-[#8e8d88]">Copy basket</p>
        <p className="text-[15px] leading-snug">Rebuild yours from what @caster posted about this week.</p>
        <span className="self-start rounded-full bg-[#17171a] px-4 py-2 text-xs font-semibold text-white">Copy basket</span>
      </Tile>
      <Tile>
        <div className="flex items-center gap-3">
          <Ico src={ic(0)} className="h-10 w-10" />
          <div><p className="text-xl font-black leading-none">NVDA</p><p className="mt-1 text-xs text-[#8e8d88]">24h move shown live</p></div>
        </div>
        <svg viewBox="0 0 240 50" className="h-10 w-full"><polyline points="0,40 30,34 60,38 90,22 120,28 150,14 180,20 210,8 240,12" fill="none" stroke="#0000FF" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" /></svg>
        <span className="text-xs text-[#8e8d88]">DEX price · Chainlink reference</span>
      </Tile>
      <Tile>
        <p className="text-xs font-semibold uppercase tracking-wider text-[#8e8d88]">One confirmation</p>
        <p className="text-[15px] leading-snug">Approvals and every swap go out in one batch on Base.</p>
        <span className="self-start rounded-full bg-emerald-100 px-3 py-1.5 text-xs font-semibold text-emerald-700">Basket bought</span>
      </Tile>
      <Tile>
        <p className="text-xs font-semibold uppercase tracking-wider text-[#8e8d88]">Share it</p>
        <p className="text-[15px] leading-snug">Anyone can open your basket as a mini app and buy it.</p>
        <span className="self-start rounded-full bg-[#eef1ff] px-3 py-1.5 text-xs font-semibold text-[#0000FF]">/basket?t=NVDA:5,TSLA:3</span>
      </Tile>
    </>
  );
}

export function Hero({ ticks }: { ticks: Tick[] }) {
  return (
    <section
      id="top"
      className="relative isolate flex min-h-[760px] flex-col overflow-x-clip md:h-[100svh] md:max-h-[1000px] md:min-h-[600px]"
    >
      {/* Sky: Base blue fading to the page white, with soft clouds. */}
      <div aria-hidden className="absolute inset-0 -z-20 bg-[linear-gradient(180deg,#0000ff_0%,#1f4dff_28%,#6f98ff_58%,#cfdcff_80%,#fdfdfc_96%)]" />
      <div aria-hidden className="absolute -left-[10%] top-[34%] -z-10 h-40 w-[55%] rounded-full bg-white/35 blur-3xl" />
      <div aria-hidden className="absolute -right-[8%] top-[22%] -z-10 h-48 w-[50%] rounded-full bg-white/30 blur-3xl" />
      <div aria-hidden className="absolute inset-x-0 bottom-[8%] -z-10 h-56 bg-white/40 blur-3xl" />

      {COINS.map((c) => (
        <Parallax key={c.i} depth={c.depth} className="absolute -z-10 max-md:hidden" style={{ left: c.left, top: c.top }}>
          <div className="lp-pop" style={{ animationDelay: `${0.3 + c.depth * 0.3}s` }}>
            <Coin tick={ticks[c.i]} size={c.size} blur={c.blur} />
          </div>
        </Parallax>
      ))}

      <div className="mx-auto flex max-w-[960px] flex-col items-center gap-5 px-4 pt-[130px] text-center md:pt-[clamp(96px,16vh,150px)]">
        <p className="lp-rise rounded-full bg-white/15 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.18em] text-white ring-1 ring-white/30 backdrop-blur" style={{ animationDelay: "0.1s" }}>
          Tokenized stocks on Base
        </p>
        <h1 className="font-display text-[56px] font-extrabold leading-[0.98] tracking-[-0.035em] text-white md:text-[clamp(64px,min(8vw,12vh),108px)]">
          <Words text="Your feed" /> <br />
          <span className="font-accent text-[1.06em] font-normal italic tracking-[-0.01em] text-white"><Words text="is your basket." delay={0.35} /></span>
        </h1>
        <p className="lp-rise max-w-[560px] text-base leading-normal text-white/90 md:text-lg" style={{ animationDelay: "0.55s" }}>
          Scroll Farcaster and X. Every stock people mention fills a basket of
          tokenized stocks. Copy any account&apos;s basket, buy it in one tap, and share yours.
        </p>
        <div className="lp-rise flex flex-wrap justify-center gap-3 pt-2" style={{ animationDelay: "0.7s" }}>
          <Link href="/desk" className="rounded-full bg-white px-7 py-3.5 text-[15px] font-semibold text-[#0000FF] shadow-[0_10px_30px_rgba(0,0,80,0.25)] transition-transform hover:-translate-y-0.5">
            Open the Desk
          </Link>
          <a href="#how" className="rounded-full bg-white/15 px-7 py-3.5 text-[15px] font-semibold text-white ring-1 ring-white/40 backdrop-blur transition-colors hover:bg-white/25">
            See how it works
          </a>
        </div>
      </div>

      <div className="lp-carousel lp-rise mt-auto overflow-hidden pt-8 [mask-image:linear-gradient(180deg,#000_70%,transparent)] md:pt-4" style={{ animationDelay: "0.9s" }} aria-hidden>
        <div className="lp-drift flex w-max gap-4 pb-6 pl-4">
          <TileRow ticks={ticks} />
          <TileRow ticks={ticks} />
        </div>
      </div>
    </section>
  );
}
