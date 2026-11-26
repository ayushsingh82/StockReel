// Farcaster chatter per ticker, from Neynar cast search (server-side only;
// the key never reaches the browser). Without NEYNAR_API_KEY this returns
// nothing and the feed falls back to market-only ranking.
import { cacheLife } from "next/cache";

export type CastInfo = {
  hash: string;
  text: string;
  username: string;
  likes: number;
  timestamp: string; // ISO
};

export type Chatter = {
  count24h: number;
  count7d: number;
  top: CastInfo | null; // most liked recent cast
};

const API = "https://api.neynar.com/v2/farcaster/cast/search";
const CONCURRENCY = 4;
const DAY = 24 * 3600 * 1000;

type NeynarCast = {
  hash: string;
  text: string;
  timestamp: string;
  author: { username: string };
  reactions?: { likes_count?: number };
};

async function searchTicker(ticker: string, key: string): Promise<Chatter | null> {
  const url = new URL(API);
  url.searchParams.set("q", `$${ticker}`);
  url.searchParams.set("mode", "literal");
  url.searchParams.set("sort_type", "desc_chron");
  url.searchParams.set("limit", "25");
  const res = await fetch(url, { headers: { "x-api-key": key } });
  if (!res.ok) return null;
  const json = (await res.json()) as { result?: { casts?: NeynarCast[] } };

  const now = Date.now();
  // Drop pair noise such as "$NVDA/USDG" (crypto pools, not the stock).
  const pair = new RegExp(`(\\$${ticker}\\s*/|/\\s*\\$?${ticker}\\b)`, "i");
  const casts = (json.result?.casts ?? []).filter(
    (c) => !pair.test(c.text) && now - Date.parse(c.timestamp) < 7 * DAY,
  );

  let top: NeynarCast | null = null;
  for (const c of casts) {
    if ((c.reactions?.likes_count ?? 0) >= (top?.reactions?.likes_count ?? -1)) top = c;
  }
  return {
    count24h: casts.filter((c) => now - Date.parse(c.timestamp) < DAY).length,
    count7d: casts.length,
    top: top
      ? {
          hash: top.hash,
          text: top.text,
          username: top.author.username,
          likes: top.reactions?.likes_count ?? 0,
          timestamp: top.timestamp,
        }
      : null,
  };
}

/** Chatter for each ticker (e.g. "NVDA"). Cached; failures are skipped. */
export async function getChatter(tickers: string[]): Promise<Record<string, Chatter>> {
  "use cache";
  cacheLife({ stale: 120, revalidate: 600, expire: 3600 });

  const key = process.env.NEYNAR_API_KEY;
  if (!key) return {};

  const out: Record<string, Chatter> = {};
  let next = 0;
  const worker = async () => {
    while (next < tickers.length) {
      const t = tickers[next++];
      const c = await searchTicker(t, key).catch(() => null);
      if (c && c.count7d > 0) out[t] = c;
    }
  };
  await Promise.all(Array.from({ length: CONCURRENCY }, worker));
  return out;
}

/** Score added to a stock's market score. Recent, liked casts count most. */
export function boostOf(c: Chatter | undefined): number {
  if (!c) return 0;
  const likes = c.top?.likes ?? 0;
  return Math.min(c.count24h * 6 + c.count7d * 1 + Math.min(likes, 10) * 0.5, 25);
}
