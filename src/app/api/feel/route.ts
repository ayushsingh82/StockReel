import { getFeelIndex, getFeelStock } from "@/lib/feel";
import { getTokenizedStocks } from "@/lib/stocks";

// GET /api/feel?token=0x...  Feel.cash coins paired with one catalog stock.
export async function GET(request: Request) {
  const token = (new URL(request.url).searchParams.get("token") ?? "").toLowerCase();
  if (!/^0x[0-9a-f]{40}$/.test(token)) {
    return Response.json({ error: "invalid token" }, { status: 400 });
  }
  try {
    const stocks = await getTokenizedStocks();
    const stock = stocks.find((s) => s.address.toLowerCase() === token);
    if (!stock) {
      return Response.json({ error: "unknown token" }, { status: 404 });
    }
    // ?only=market skips the coin index, which is slow when cold.
    const marketOnly = new URL(request.url).searchParams.get("only") === "market";
    const market = await getFeelStock(stock.symbol.replace(/c$/, "")).catch(() => null);
    if (marketOnly) return Response.json({ market });
    const index = await getFeelIndex();
    // Building the index is slow when cold, so let the CDN keep each answer.
    return Response.json(
      { coins: index[token] ?? [], market },
      { headers: { "Cache-Control": "public, s-maxage=900, stale-while-revalidate=3600" } },
    );
  } catch (e) {
    return Response.json(
      { error: e instanceof Error ? e.message : "feel failed" },
      { status: 502 },
    );
  }
}
