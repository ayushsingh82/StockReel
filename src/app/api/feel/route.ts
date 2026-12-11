import { getFeelIndex } from "@/lib/feel";
import { getTokenizedStocks } from "@/lib/stocks";

// GET /api/feel?token=0x...  Feel.cash coins paired with one catalog stock.
export async function GET(request: Request) {
  const token = (new URL(request.url).searchParams.get("token") ?? "").toLowerCase();
  if (!/^0x[0-9a-f]{40}$/.test(token)) {
    return Response.json({ error: "invalid token" }, { status: 400 });
  }
  try {
    const stocks = await getTokenizedStocks();
    if (!stocks.some((s) => s.address.toLowerCase() === token)) {
      return Response.json({ error: "unknown token" }, { status: 404 });
    }
    const index = await getFeelIndex();
    // Building the index is slow when cold, so let the CDN keep each answer.
    return Response.json(
      { coins: index[token] ?? [] },
      { headers: { "Cache-Control": "public, s-maxage=900, stale-while-revalidate=3600" } },
    );
  } catch (e) {
    return Response.json(
      { error: e instanceof Error ? e.message : "feel failed" },
      { status: 502 },
    );
  }
}
