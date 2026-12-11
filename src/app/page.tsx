import { Hero, type Tick } from "@/components/landing/Hero";
import { Nav } from "@/components/landing/Nav";
import { Bento, Faq, Finale, Personas, Stack, Steps } from "@/components/landing/Sections";
import { Statement } from "@/components/landing/Statement";
import { getTokenizedStocks } from "@/lib/stocks";

// Landing for web visitors. The swipe feed is at /feed and the Desk at /desk.
const TICKERS = ["NVDA", "TSLA", "AAPL", "MSFT", "COIN", "HOOD"];

export default async function Landing() {
  const all = await getTokenizedStocks().catch(() => []);
  const ticks: Tick[] = TICKERS.map((t) => ({
    t,
    icon: all.find((x) => x.symbol === `${t}c`)?.iconUrl ?? null,
  }));

  return (
    <div className="min-h-dvh bg-[#fdfdfc] font-sans text-[#17171a]">
      <Nav />
      <main>
        <Hero ticks={ticks} />
        <Statement
          lines={[
            ["Scroll Farcaster", { brand: "farcaster", note: "Beta v2 live" }],
            ["and", { brand: "x", note: "Beta v1 live" }, "every day."],
            ["Every stock", { icon: ticks[0].icon, label: "N" }, "you read"],
            ["fills your", { icon: ticks[1].icon, label: "T" }, "basket."],
          ]}
        />
        <Bento ticks={ticks} />
        <Steps ticks={ticks} />
        <Personas />
        <Stack />
        <Faq />
      </main>
      <Finale />
    </div>
  );
}
