import { connection } from "next/server";
import { Suspense } from "react";
import { getChainlinkRefs } from "@/lib/chainlink";
import { Feed } from "@/components/Feed";
import { getRankedStocks, isUsMarketOpen } from "@/lib/market";
import { getTokenizedStocks } from "@/lib/stocks";

async function FeedLoader() {
  // Market data and the clock change per request, so don't prerender this.
  await connection();
  const stocks = await getTokenizedStocks();
  const ranked = await getRankedStocks(stocks, 25);
  // Reference prices are a nice-to-have; never let them break the feed.
  const refs = await getChainlinkRefs().catch(() => ({}));
  return <Feed stocks={ranked} marketOpen={isUsMarketOpen()} refs={refs} />;
}

// Cache Components is on in this project, so uncached data must sit
// behind a Suspense boundary.
export default function Home() {
  return (
    <Suspense
      fallback={
        <main className="grid h-dvh place-items-center bg-[#0b0b0f] text-white/60">
          Loading stocks…
        </main>
      }
    >
      <FeedLoader />
    </Suspense>
  );
}
