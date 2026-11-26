import { getSparkline } from "@/lib/history";
import { getMarketData } from "@/lib/market";
import { getTokenizedStocks } from "@/lib/stocks";

// GET /api/sparkline?pool=0x...
// Only pools that belong to a catalog token are served (no open proxy).
export async function GET(request: Request) {
  const pool = (new URL(request.url).searchParams.get("pool") ?? "").toLowerCase();
  if (!/^0x[0-9a-f]{40}$/.test(pool)) {
    return Response.json({ error: "invalid pool" }, { status: 400 });
  }
  try {
    const stocks = await getTokenizedStocks();
    const market = await getMarketData(stocks.map((s) => s.address));
    const known = [...market.values()].some((m) => m.topPool?.toLowerCase() === pool);
    if (!known) return Response.json({ error: "unknown pool" }, { status: 404 });

    return Response.json({ closes: await getSparkline(pool) });
  } catch (e) {
    return Response.json(
      { error: e instanceof Error ? e.message : "sparkline failed" },
      { status: 502 },
    );
  }
}
