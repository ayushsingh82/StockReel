import type { Metadata } from "next";
import { Page } from "@/components/Page";

export const metadata: Metadata = { title: "About · Stock Reels" };

const ITEMS = [
  ["Testnet demo", "Buys currently run on Base Sepolia against our own test market. The tokens are test tokens with no value, not Coinbase stocks. Velora is used only on mainnet."],
  ["How it works", "Read posts from Farcaster and X. Stocks mentioned there fill a basket, which you can buy with USDC on Base after confirming in your wallet."],
  ["Feel.cash", "Stock cards and the Community page show coins launched on Feel.cash that are paired with a tokenized stock. We read Feel's public API and hide coins with fewer than 10 holders."],
  ["Data", "Prices come from Base DEX markets, with a Chainlink reference where a feed exists. Swaps are routed through Velora."],
  ["Your control", "Non-custodial. Approvals are for the exact amount, and nothing is signed for you."],
  ["Who can use it", "Coinbase tokenized stocks are for eligible users outside the U.S. This is an experimental project and not financial advice."],
] as const;

export default function AboutPage() {
  return (
    <Page active="/about" title="About" lead="Your feed is your basket.">
      <div className="grid gap-3 sm:grid-cols-2">
        {ITEMS.map(([title, body]) => (
          <section key={title} className="rounded-3xl bg-white p-5 ring-1 ring-[#e3e7f5]">
            <h2 className="font-display text-lg font-bold">{title}</h2>
            <p className="mt-2 text-sm leading-relaxed text-[#55544f]">{body}</p>
          </section>
        ))}
      </div>
    </Page>
  );
}
