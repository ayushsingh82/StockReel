import { getTokenizedStocks } from "@/lib/stocks";
import { getBuyQuote, MAX_BUY_USD, NoRouteError } from "@/lib/velora";

// GET /api/quote?token=0x...&usd=1
// Only tokens from the Coinbase catalog are quoted, and the amount is capped.
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const token = (searchParams.get("token") ?? "").toLowerCase();
  const usd = Number(searchParams.get("usd") ?? "1");

  if (!/^0x[0-9a-f]{40}$/.test(token)) {
    return Response.json({ error: "invalid token address" }, { status: 400 });
  }
  if (!Number.isFinite(usd) || usd <= 0 || usd > MAX_BUY_USD) {
    return Response.json(
      { error: `usd must be between 0 and ${MAX_BUY_USD}` },
      { status: 400 },
    );
  }

  try {
    const stocks = await getTokenizedStocks();
    const stock = stocks.find((s) => s.address.toLowerCase() === token);
    if (!stock) {
      return Response.json({ error: "unknown token" }, { status: 404 });
    }
    if (stock.pausedFeatures.length > 0) {
      return Response.json({ error: "token is paused" }, { status: 409 });
    }

    const quote = await getBuyQuote({
      token: stock.address,
      decimals: stock.decimals,
      multiplier: stock.multiplier,
      usd,
    });
    return Response.json({ symbol: stock.symbol, quote });
  } catch (e) {
    if (e instanceof NoRouteError) {
      return Response.json({ error: e.message }, { status: 422 });
    }
    return Response.json(
      { error: e instanceof Error ? e.message : "quote failed" },
      { status: 502 },
    );
  }
}
