import type { Metadata } from "next";
import { Suspense } from "react";
import { Page } from "@/components/Page";
import { SavedBaskets } from "@/components/SavedBaskets";
import { getTokenizedStocks } from "@/lib/stocks";

export const metadata: Metadata = { title: "My baskets · Stock Reels" };

// Ticker (NVDA) to its token address and icon.
async function Baskets() {
  const stocks = await getTokenizedStocks().catch(() => []);
  const tokens = Object.fromEntries(stocks.map((s) => [s.symbol.replace(/c$/, ""), { address: s.address, icon: s.iconUrl ?? null }]));
  return <SavedBaskets tokens={tokens} />;
}

export default function BasketsPage() {
  return (
    <Page active="/baskets" title="My baskets" lead="What you have bought with this wallet, and baskets you saved in this browser.">
      <Suspense fallback={<p className="text-sm text-[#55544f]">Loading…</p>}>
        <Baskets />
      </Suspense>
    </Page>
  );
}
