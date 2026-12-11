import { getRankedStocks, isUsMarketOpen } from "@/lib/market";
import {
  getFarcasterPosts,
  getXPosts,
  resolveFid,
  type Mode,
  type SourceResult,
} from "@/lib/social";
import type { Post } from "@/lib/social";
import { getTokenizedStocks } from "@/lib/stocks";

// GET /api/desk?source=all|farcaster|x&mode=cashtags|mine&fid=&username=&handles=a,b
// Returns posts from both networks plus live quotes for every ticker they
// mention that we can actually buy.
export async function GET(request: Request) {
  const sp = new URL(request.url).searchParams;
  const source = sp.get("source") ?? "all";
  const mode: Mode = sp.get("mode") === "mine" ? "mine" : "cashtags";

  let fid: number | null = /^\d{1,10}$/.test(sp.get("fid") ?? "") ? Number(sp.get("fid")) : null;
  const username = (sp.get("username") ?? "").replace(/^@/, "");
  if (!fid && /^[a-z0-9._-]{1,30}$/i.test(username)) fid = await resolveFid(username.toLowerCase());
  const handles = (sp.get("handles") ?? "")
    .split(",")
    .map((h) => h.trim().replace(/^@/, ""))
    .filter((h) => /^[A-Za-z0-9_]{1,15}$/.test(h))
    .slice(0, 10);

  try {
    const stocks = await getTokenizedStocks();
    const ranked = await getRankedStocks(stocks, 25);
    const quotes: Record<
      string,
      { ticker: string; symbol: string; address: string; name: string; iconUrl?: string; priceUsd: number; change24hPct: number | null }
    > = {};
    for (const s of ranked) {
      const ticker = s.symbol.replace(/c$/, "");
      quotes[ticker] = {
        ticker,
        symbol: s.symbol,
        address: s.address,
        name: s.name,
        iconUrl: s.iconUrl,
        priceUsd: s.priceUsd,
        change24hPct: s.change24hPct,
      };
    }
    const known = Object.keys(quotes);
    const hot = known.slice(0, 8); // ranked list is already strongest first

    // Labelled sample posts, used when a network has no API access.
    const samplePosts = (): Post[] => {
      const [a, b, c] = known;
      const now = Date.now();
      const mk = (i: number, source: "farcaster" | "x", handle: string, name: string, text: string, tickers: string[], mins: number, likes: number): Post => ({
        id: `demo:${i}`, source, text, author: { name, handle }, tickers,
        timestamp: new Date(now - mins * 60_000).toISOString(),
        likes, reposts: Math.round(likes / 6), replies: Math.round(likes / 9),
        url: source === "x" ? "https://x.com" : "https://farcaster.xyz",
      });
      return [
        mk(1, "farcaster", "sampleuser", "Sample Trader", `$${a} is ripping again. Volume is double the 7d average and nobody is talking about it yet.`, [a], 4, 128),
        mk(2, "x", "samplemacro", "Sample Macro", `Rotation out of $${b} into $${c} continues. Watching the open.`, [b, c], 17, 342),
        mk(3, "farcaster", "samplebuilder", "Sample Builder", `Tokenized stocks on Base at 2am is still wild. Picked up some $${c} between meetings.`, [c], 38, 56),
        mk(4, "x", "sampleearnings", "Sample Earnings", `Earnings week. $${a} and $${b} are the two names everyone is positioned around.`, [a, b], 71, 910),
      ];
    };
    const demoPayload = () =>
      Response.json({
        demo: true, quotes, marketOpen: isUsMarketOpen(), fid: null,
        status: { farcaster: { status: "ok" }, x: { status: "ok" } },
        posts: samplePosts().filter((p) => source === "all" || p.source === source),
      });
    // ?demo=1 always shows clearly labelled sample posts.
    if (sp.get("demo") === "1") return demoPayload();

    const skipped: SourceResult = { posts: [], status: "ok" };
    const [fc, x] = await Promise.all([
      source === "x" ? skipped : getFarcasterPosts({ mode, fid, tickers: hot, known }),
      source === "farcaster" ? skipped : getXPosts({ mode, handles, tickers: hot, known }),
    ]);

    // No keys configured at all: show the labelled samples instead of a blank page.
    const fcOff = source === "x" || fc.status === "not_configured";
    const xOff = source === "farcaster" || x.status === "not_configured";
    if (fcOff && xOff) return demoPayload();

    // Newest first; engagement breaks ties between same-minute posts.
    const live = [...fc.posts, ...x.posts].sort(
      (a, b) =>
        Date.parse(b.timestamp) - Date.parse(a.timestamp) ||
        b.likes - a.likes,
    );
    // A network without API access is filled with samples, after the real posts.
    const missing = [
      ...(source !== "x" && fc.status === "not_configured" ? ["farcaster"] : []),
      ...(source !== "farcaster" && x.status === "not_configured" ? ["x"] : []),
    ];
    const posts = [...live, ...samplePosts().filter((p) => missing.includes(p.source))];

    return Response.json({
      posts,
      quotes,
      marketOpen: isUsMarketOpen(),
      fid,
      status: {
        farcaster: source === "x" ? "skipped" : { status: fc.status, message: fc.message },
        x: source === "farcaster" ? "skipped" : { status: x.status, message: x.message },
      },
    });
  } catch (e) {
    return Response.json(
      { error: e instanceof Error ? e.message : "failed to load the desk" },
      { status: 502 },
    );
  }
}
