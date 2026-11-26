import Link from "next/link";
import { Logo, Wordmark } from "@/components/Logo";

export function Navbar() {
  return (
    <header className="sticky top-0 z-50 bg-white/90 backdrop-blur">
      <div className="mx-auto flex max-w-5xl items-stretch justify-between px-6">
        <Link href="/" className="flex items-center py-3.5">
          <Wordmark />
        </Link>
        <nav className="flex items-stretch font-pixel text-sm font-bold uppercase tracking-wider">
          {[
            ["How it works", "#how"],
            ["Features", "#features"],
            ["FAQ", "#faq"],
          ].map(([label, href]) => (
            <a
              key={href}
              href={href}
              className="hidden items-center border-l border-[#DDE3E9] px-5 text-[#787878] transition-colors hover:bg-[#0000FF] hover:text-white sm:flex"
            >
              {label}
            </a>
          ))}
          <Link
            href="/feed"
            className="btn-shimmer my-2.5 ml-3 flex items-center border border-[#0000FF] bg-[#0000FF] px-5 text-white shadow-[3px_3px_0_#111111] transition-transform hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-[2px_2px_0_#111111]"
          >
            Open app
          </Link>
        </nav>
      </div>
    </header>
  );
}

const COLS = [
  {
    title: "App",
    links: [
      ["Open the feed", "/feed"],
      ["How it works", "/#how"],
      ["FAQ", "/#faq"],
    ],
  },
  {
    title: "Built on",
    links: [
      ["Base", "https://base.org"],
      ["Tokenized Stocks", "https://docs.base.org/sdks/tokenized-stocks/overview"],
      ["Farcaster", "https://farcaster.xyz"],
    ],
  },
  {
    title: "Data",
    links: [
      ["GeckoTerminal", "https://www.geckoterminal.com"],
      ["Chainlink", "https://chain.link"],
      ["Neynar", "https://neynar.com"],
    ],
  },
];

export function Footer() {
  return (
    <footer className="border-t border-[#111111] bg-white">
      <div className="mx-auto grid max-w-5xl gap-0 px-6 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
        <div className="border-[#DDE3E9] py-10 md:border-r md:pr-8">
          <Wordmark />
          <p className="mt-4 max-w-xs text-sm text-[#6F6F6F]">
            Doom scrolling, turned into stock trading. Swipe tokenized stocks on
            Base and tap to buy $1.
          </p>
          <div className="mt-5 flex gap-2" aria-hidden>
            {[0, 1, 2, 3, 4].map((i) => (
              <span
                key={i}
                className="illo-pulse h-3 w-3 bg-[#0000FF]"
                style={{ animationDelay: `${i * 0.3}s` }}
              />
            ))}
          </div>
        </div>
        {COLS.map((c) => (
          <div
            key={c.title}
            className="border-t border-[#DDE3E9] py-8 md:border-t-0 md:border-r md:px-6 last:md:border-r-0"
          >
            <p className="font-pixel text-sm font-bold uppercase tracking-[0.18em] text-[#0000FF]">
              {c.title}
            </p>
            <ul className="mt-4 space-y-2.5 text-sm">
              {c.links.map(([label, href]) => (
                <li key={label}>
                  <a
                    href={href}
                    {...(href.startsWith("http")
                      ? { target: "_blank", rel: "noreferrer" }
                      : {})}
                    className="text-[#6F6F6F] hover:text-[#0000FF]"
                  >
                    {label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="border-t border-[#DDE3E9]">
        <div className="mx-auto flex max-w-5xl flex-col gap-3 px-6 py-6 text-xs text-[#787878]">
          <p className="max-w-3xl">
            Stock Reels is an experimental project, not financial,
            investment, legal or tax advice, and not an offer or solicitation to
            buy any security. Coinbase tokenized stocks are only available to
            persons in eligible jurisdictions outside the U.S. Participation is
            at your own risk.
          </p>
          <p className="flex items-center gap-2">
            <Logo size={14} /> Stock Reels · Built on Base
          </p>
        </div>
      </div>
    </footer>
  );
}
