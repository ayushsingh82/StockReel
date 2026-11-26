import { getTokenizedStocks } from "@/lib/stocks";

export async function GET() {
  try {
    const tokens = await getTokenizedStocks();
    return Response.json({ count: tokens.length, tokens });
  } catch (e) {
    return Response.json(
      { error: e instanceof Error ? e.message : "failed to load tokens" },
      { status: 502 },
    );
  }
}
