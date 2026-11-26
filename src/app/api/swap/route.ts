import { getTokenizedStocks } from "@/lib/stocks";
import { buildSwapTx, MAX_BUY_USD, NoRouteError } from "@/lib/velora";

// POST /api/swap  { token, usd, userAddress }
// Returns unsigned calldata. The user's wallet signs and sends it.
export async function POST(request: Request) {
  let body: { token?: string; usd?: number; userAddress?: string };
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "invalid JSON" }, { status: 400 });
  }
  const token = (body.token ?? "").toLowerCase();
  const usd = Number(body.usd);
  const userAddress = body.userAddress ?? "";

  if (!/^0x[0-9a-f]{40}$/.test(token) || !/^0x[0-9a-fA-F]{40}$/.test(userAddress)) {
    return Response.json({ error: "invalid address" }, { status: 400 });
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
    if (!stock) return Response.json({ error: "unknown token" }, { status: 404 });
    if (stock.pausedFeatures.length > 0) {
      return Response.json({ error: "token is paused" }, { status: 409 });
    }
    const built = await buildSwapTx({
      token: stock.address,
      decimals: stock.decimals,
      usd,
      userAddress,
    });
    return Response.json(built);
  } catch (e) {
    if (e instanceof NoRouteError) {
      return Response.json({ error: e.message }, { status: 422 });
    }
    return Response.json(
      { error: e instanceof Error ? e.message : "swap build failed" },
      { status: 502 },
    );
  }
}
