import { getRankedStocks, isUsMarketOpen } from "@/lib/market";
import { getTokenizedStocks } from "@/lib/stocks";

export async function GET() {
  try {
    const stocks = await getTokenizedStocks();
    const ranked = await getRankedStocks(stocks, 25);
    return Response.json({
      marketOpen: isUsMarketOpen(),
      count: ranked.length,
      stocks: ranked,
    });
  } catch (e) {
    return Response.json(
      { error: e instanceof Error ? e.message : "failed to load market data" },
      { status: 502 },
    );
  }
}
