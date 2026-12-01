import { getQuotes } from "@/lib/quotes";
import { getCallerWeights } from "@/lib/social";

// GET /api/caller?source=farcaster|x&handle=name
// The stocks one account posted about in the last 7 days, as basket weights.
export async function GET(request: Request) {
  const sp = new URL(request.url).searchParams;
  const source = sp.get("source") === "x" ? "x" : "farcaster";
  const handle = (sp.get("handle") ?? "").replace(/^@/, "");
  if (!/^[A-Za-z0-9._-]{1,30}$/.test(handle)) {
    return Response.json({ error: "invalid handle" }, { status: 400 });
  }
  try {
    const quotes = await getQuotes();
    const r = await getCallerWeights({ source, handle, known: Object.keys(quotes) });
    return Response.json({ handle, source, ...r });
  } catch (e) {
    return Response.json(
      { error: e instanceof Error ? e.message : "failed" },
      { status: 502 },
    );
  }
}
