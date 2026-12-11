import Link from "next/link";
import { ConnectWallet } from "@/components/ConnectWallet";
import { Logo } from "@/components/Logo";
import { TESTNET } from "@/lib/net";

const LINKS = [
  // Dashboard: tiles. Feed: stacked reels. Community: people. Baskets: a basket. About: info.
  ["Dashboard", "/desk", "M4 3h5a1 1 0 0 1 1 1v7a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1zM15 3h5a1 1 0 0 1 1 1v3a1 1 0 0 1-1 1h-5a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1zM15 12h5a1 1 0 0 1 1 1v7a1 1 0 0 1-1 1h-5a1 1 0 0 1-1-1v-7a1 1 0 0 1 1-1zM4 16h5a1 1 0 0 1 1 1v3a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1v-3a1 1 0 0 1 1-1z"],
  ["Feed", "/feed", "M7 2h10M5 6h14M5 10h14a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2zM10 13l5 3-5 3z"],
  ["Community", "/community", "M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"],
  ["My baskets", "/baskets", "M5 11l4-7M19 11l-4-7M2 11h20M3.5 11l1.6 7.4a2 2 0 0 0 2 1.6h9.8a2 2 0 0 0 2-1.6l1.6-7.4M9 15v1M15 15v1M12 15v1"],
  ["About", "/about", "M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM12 16v-4M12 8h.01"],
] as const;

export type Section = (typeof LINKS)[number][1];

// Dashboard navigation: a fixed sidebar on wide screens (pages leave room with
// `lg:pl-60`) and a row of links on small ones. The logo goes home.
export function AppNav({ active, mobile = true }: { active: Section; mobile?: boolean }) {
  return (
    <header
      className={`${mobile ? "flex" : "hidden lg:flex"} flex-wrap items-center gap-3 border-b border-[#e3e7f5] bg-white px-4 py-3 text-[#17171a] lg:fixed lg:inset-y-0 lg:left-0 lg:z-30 lg:w-60 lg:flex-col lg:flex-nowrap lg:items-stretch lg:gap-8 lg:border-b-0 lg:border-r lg:py-6`}
    >
      <Link href="/" className="flex items-center gap-2.5 lg:px-2">
        <Logo size={34} />
        <span className="font-display text-xl font-bold tracking-tight">Stock Reels</span>
      </Link>
      <nav aria-label="Main" className="flex w-full flex-wrap gap-1 lg:flex-col">
        {LINKS.map(([label, href, icon]) => {
          const current = active === href;
          return (
            <Link
              key={href}
              href={href}
              aria-current={current ? "page" : undefined}
              className={`flex items-center gap-3 rounded-full px-2 py-1 pr-3 text-sm font-semibold transition-colors lg:rounded-xl lg:py-1.5 ${current ? "bg-[#0000ff] text-white" : "text-[#3d3d45] hover:bg-[#eef1ff]"}`}
            >
              <span className={`grid h-6 w-6 place-items-center rounded-lg lg:h-8 lg:w-8 ${current ? "bg-white/20" : "bg-[#eef1ff] text-[#0000ff]"}`}>
                <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 lg:h-[18px] lg:w-[18px]" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                  <path d={icon} />
                </svg>
              </span>
              {label}
            </Link>
          );
        })}
      </nav>
      <div className="ml-auto flex flex-col gap-3 lg:ml-0 lg:mt-auto lg:border-t lg:border-[#e3e7f5] lg:pt-4">
        <ConnectWallet className="bg-[#0000ff] text-white" />
        <p className="hidden px-2 text-center text-xs text-[#8e8d88] lg:block">{TESTNET ? "Testnet demo on Base Sepolia" : "Tokenized stocks on Base"}</p>
      </div>
    </header>
  );
}
