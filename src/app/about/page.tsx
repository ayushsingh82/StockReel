import type { Metadata } from "next";
import Link from "next/link";
import { FarcasterMark, XMark } from "@/components/Brands";
import { Logo } from "@/components/Logo";
import { Page } from "@/components/Page";
import { EXPLORER, TEST_MARKET, TESTNET } from "@/lib/net";

export const metadata: Metadata = { title: "About · Stock Reels" };

// Two-tone icons drawn for this page: a soft fill under a solid line.
const ICONS = {
  read: (
    <>
      <rect x="4" y="4" width="22" height="18" rx="6" className="fill-current opacity-20" />
      <path d="M8 6h14a4 4 0 0 1 4 4v8a4 4 0 0 1-4 4h-8l-6 5v-5a4 4 0 0 1-4-4v-8a4 4 0 0 1 4-4z" />
      <path d="M17 10c-1-1-4-1-4 1s5 1.500 5 4-3 2.500-5 1.200M15.500 8.500v11" />
    </>
  ),
  basket: (
    <>
      <path d="M5 13h22l-2.500 12a3 3 0 0 1-3 2.400H10.500a3 3 0 0 1-3-2.400z" className="fill-current opacity-20" />
      <path d="M3 13h26M5 13l2.500 12a3 3 0 0 0 3 2.400h11a3 3 0 0 0 3-2.400L27 13M10 13l5-8M22 13l-5-8M12 18v4M16 18v4M20 18v4" />
    </>
  ),
  confirm: (
    <>
      <path d="M16 3l11 4v8c0 7-4.500 11.500-11 14C9.500 26.500 5 22 5 15V7z" className="fill-current opacity-20" />
      <path d="M16 3l11 4v8c0 7-4.500 11.500-11 14C9.500 26.500 5 22 5 15V7zM11 15.500l3.500 3.500 7-7" />
    </>
  ),
  share: (
    <>
      <circle cx="23" cy="8" r="4.500" className="fill-current opacity-20" />
      <circle cx="9" cy="16" r="4.500" className="fill-current opacity-20" />
      <circle cx="23" cy="24" r="4.500" className="fill-current opacity-20" />
      <path d="M23 12.500a4.500 4.500 0 1 0 0-9 4.500 4.500 0 0 0 0 9zM9 20.500a4.500 4.500 0 1 0 0-9 4.500 4.500 0 0 0 0 9zM23 28.500a4.500 4.500 0 1 0 0-9 4.500 4.500 0 0 0 0 9zM13 14l6-3.800M13 18l6 3.800" />
    </>
  ),
  coins: (
    <>
      <circle cx="12" cy="13" r="8" className="fill-current opacity-20" />
      <path d="M12 21a8 8 0 1 0 0-16 8 8 0 0 0 0 16zM21.500 11.300a8 8 0 1 1-9.800 10.200M10 13h4M12 11v4" />
    </>
  ),
  price: (
    <>
      <path d="M4 24l7-8 5 4 11-12v20H4z" className="fill-current opacity-20" />
      <path d="M4 22l7-8 5 4 11-12M20 6h7v7M4 28h24" />
    </>
  ),
  wallet: (
    <>
      <rect x="4" y="9" width="24" height="18" rx="5" className="fill-current opacity-20" />
      <path d="M8 9h15a5 5 0 0 1 5 5v8a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5V10a5 5 0 0 1 5-5h12v4M20 18h4" />
    </>
  ),
};

function Icon({ name }: { name: keyof typeof ICONS }) {
  return (
    <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-[#eef1ff] text-[#0000ff]">
      <svg viewBox="0 0 32 32" className="h-7 w-7" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
        {ICONS[name]}
      </svg>
    </span>
  );
}

const STEPS = [
  ["read", "Read", "Posts from Farcaster and X, with every $TICKER priced inline."],
  ["basket", "Collect", "Stocks you read, or add with +, fill one basket."],
  ["confirm", "Confirm", "You approve the exact amount in your own wallet."],
  ["share", "Share", "Send a link a friend can open and buy."],
] as const;

const card = "rounded-3xl bg-white p-5 ring-1 ring-[#e3e7f5]";
const heading = "font-display text-xl font-bold tracking-tight";

export default function AboutPage() {
  return (
    <Page active="/about" title="About" lead="What Stock Reels does and what it is built on.">
      <section className="relative overflow-hidden rounded-[32px] bg-[linear-gradient(135deg,#0000ff_0%,#1f4dff_45%,#6f98ff_100%)] p-6 text-white sm:p-9">
        <div aria-hidden className="absolute -right-10 -top-16 h-56 w-56 rounded-full bg-white/20 blur-3xl" />
        <Logo size={52} />
        <h2 className="mt-4 font-display text-4xl font-extrabold leading-[1.02] tracking-[-0.035em] sm:text-6xl">
          Your feed <span className="font-accent font-normal italic">is your basket.</span>
        </h2>
        <p className="mt-3 max-w-[540px] text-sm leading-relaxed text-white/90 sm:text-base">
          Stock ideas start in the feed. Stock Reels lets you act on them there: see the price, build a basket and buy it on Base.
        </p>
        <div className="mt-5 flex flex-wrap gap-3 text-sm font-semibold">
          <Link href="/desk" className="rounded-full bg-white px-5 py-2.5 text-[#0000ff]">Open the dashboard</Link>
          <Link href="/community" className="rounded-full bg-white/15 px-5 py-2.5 ring-1 ring-white/40">See community coins</Link>
        </div>
      </section>

      <ol className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {STEPS.map(([icon, title, body], i) => (
          <li key={title} className={`${card} flex flex-col gap-3`}>
            <div className="flex items-center justify-between">
              <Icon name={icon} />
              <span className="font-accent text-4xl italic text-[#c9d1f0]">{i + 1}</span>
            </div>
            <h3 className={heading}>{title}</h3>
            <p className="text-sm leading-relaxed text-[#55544f]">{body}</p>
          </li>
        ))}
      </ol>

      <div className="grid gap-3 md:grid-cols-2">
        <section className={`${card} md:col-span-2 flex flex-col gap-4 sm:flex-row sm:items-start`}>
          <Icon name="coins" />
          <div>
            <h3 className={heading}>Community coins from Feel.cash</h3>
            <p className="mt-1 text-sm leading-relaxed text-[#55544f]">
              Coins launched on Feel.cash and paired with a tokenized stock appear on that stock&apos;s card and on the Community page. We read
              Feel&apos;s public API, match by contract address and hide coins with fewer than 10 holders. They are user-made, not shares.
            </p>
            <a href="https://feel.cash" target="_blank" rel="noreferrer" className="mt-2 inline-block text-sm font-semibold text-[#0000ff]">feel.cash ↗</a>
          </div>
        </section>

        <section className={`${card} flex flex-col gap-3`}>
          <Icon name="price" />
          <h3 className={heading}>Where the data comes from</h3>
          <ul className="flex flex-col gap-2 text-sm text-[#55544f]">
            <li className="flex items-center gap-2"><FarcasterMark className="h-4 w-4" /> Farcaster posts through Neynar</li>
            <li className="flex items-center gap-2"><XMark className="h-3.5 w-3.5" /> X posts are samples for now</li>
            <li>Prices from Base DEX markets, with a Chainlink reference</li>
          </ul>
        </section>

        <section className={`${card} flex flex-col gap-3`}>
          <Icon name="wallet" />
          <h3 className={heading}>Your control</h3>
          <p className="text-sm leading-relaxed text-[#55544f]">
            Non-custodial. Approvals are for the exact amount, nothing is signed for you, and we never see your keys.
          </p>
        </section>
      </div>

      {TESTNET ? (
        <section className="rounded-3xl bg-amber-50 p-5 ring-1 ring-amber-200">
          <h3 className={heading}>Testnet demo</h3>
          <p className="mt-1 text-sm leading-relaxed text-[#55544f]">
            Buys run on Base Sepolia against our own test market. The tokens are test tokens with no value, not Coinbase stocks.
          </p>
          <div className="mt-3 flex flex-wrap gap-2 text-sm font-semibold">
            {[
              ["Swap contract", TEST_MARKET.swap],
              ["Test USDC", TEST_MARKET.usdc],
            ].map(([name, address]) => (
              <a key={name} href={`${EXPLORER}/address/${address}`} target="_blank" rel="noreferrer" className="rounded-full bg-white px-4 py-2 ring-1 ring-amber-200">
                {name} <span className="font-mono text-xs text-[#8e8d88]">{`${address.slice(0, 6)}…${address.slice(-4)}`}</span> ↗
              </a>
            ))}
          </div>
        </section>
      ) : null}

      <p className="text-xs leading-relaxed text-[#8e8d88]">
        Coinbase tokenized stocks are for eligible users outside the U.S. This is an experimental project and not financial advice.
      </p>
    </Page>
  );
}
