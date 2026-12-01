// Social posts for the Desk: Farcaster (Neynar) and X (X API v2), server-side
// only so the keys never reach the browser. Each source reports its own
// status, so a missing key or a failed call never breaks the other one.
import { cacheLife } from "next/cache";

export type Post = {
  id: string;
  source: "farcaster" | "x";
  text: string;
  author: { name: string; handle: string; avatar?: string };
  timestamp: string; // ISO
  likes: number;
  reposts: number;
  replies: number;
  url: string;
  image?: string;
  tickers: string[]; // known tickers mentioned as $TICKER, e.g. "NVDA"
};

export type SourceResult = {
  posts: Post[];
  status: "ok" | "not_configured" | "error";
  message?: string;
};

export type Mode = "cashtags" | "mine";

const NEYNAR = "https://api.neynar.com/v2/farcaster";
const X_API = "https://api.x.com/2";
const CONCURRENCY = 4;

/** Known tickers written as $TICKER. Unknown cashtags (crypto etc.) are ignored. */
export function extractTickers(text: string, known: Set<string>): string[] {
  const out = new Set<string>();
  for (const m of text.matchAll(/\$([A-Za-z]{1,6})\b/g)) {
    const t = m[1].toUpperCase();
    if (known.has(t)) out.add(t);
  }
  return [...out];
}

// "$NVDA/USDG" style posts are about crypto pools, not the stock.
const isPairNoise = (text: string, tickers: string[]) =>
  tickers.length === 1 &&
  new RegExp(`(\\$${tickers[0]}\\s*/|/\\s*\\$?${tickers[0]}\\b)`, "i").test(text);

// ---------- Farcaster ----------

type NeynarCast = {
  hash: string;
  text: string;
  timestamp: string;
  author: { username: string; display_name?: string; pfp_url?: string };
  reactions?: { likes_count?: number; recasts_count?: number };
  replies?: { count?: number };
  embeds?: { url?: string; metadata?: { content_type?: string } }[];
};

function fromCast(c: NeynarCast, known: Set<string>): Post {
  const image = c.embeds?.find(
    (e) =>
      e.url &&
      (e.metadata?.content_type?.startsWith("image/") ||
        /\.(png|jpe?g|gif|webp)(\?|$)/i.test(e.url)),
  )?.url;
  return {
    id: `fc:${c.hash}`,
    source: "farcaster",
    text: c.text,
    author: {
      name: c.author.display_name || c.author.username,
      handle: c.author.username,
      avatar: c.author.pfp_url,
    },
    timestamp: c.timestamp,
    likes: c.reactions?.likes_count ?? 0,
    reposts: c.reactions?.recasts_count ?? 0,
    replies: c.replies?.count ?? 0,
    url: `https://farcaster.xyz/${c.author.username}/${c.hash.slice(0, 10)}`,
    image,
    tickers: extractTickers(c.text, known),
  };
}

async function neynar<T>(path: string, params: Record<string, string>, key: string): Promise<T> {
  const url = new URL(`${NEYNAR}${path}`);
  for (const [k, v] of Object.entries(params)) url.searchParams.set(k, v);
  const res = await fetch(url, { headers: { "x-api-key": key } });
  if (!res.ok) throw new Error(`Neynar returned ${res.status}`);
  return (await res.json()) as T;
}

/** Username to FID. Cached for a day. */
export async function resolveFid(username: string): Promise<number | null> {
  "use cache";
  cacheLife({ stale: 3600, revalidate: 86400, expire: 86400 });
  const key = process.env.NEYNAR_API_KEY;
  if (!key) return null;
  try {
    const json = await neynar<{ user?: { fid?: number } }>(
      "/user/by_username",
      { username },
      key,
    );
    return json.user?.fid ?? null;
  } catch {
    return null;
  }
}

// Throws on failure so a failed call is never cached.
async function loadFarcaster(
  mode: Mode,
  fid: number | null,
  tickers: string[],
  knownList: string[],
): Promise<Post[]> {
  "use cache";
  cacheLife({ stale: 30, revalidate: 60, expire: 600 });
  const key = process.env.NEYNAR_API_KEY!;
  const known = new Set(knownList);

  if (mode === "mine") {
    const json = fid
      ? await neynar<{ casts?: NeynarCast[] }>(
          "/feed/following",
          { fid: String(fid), limit: "40" },
          key,
        )
      : await neynar<{ casts?: NeynarCast[] }>(
          "/feed/trending",
          { limit: "40", time_window: "24h" },
          key,
        );
    return (json.casts ?? []).map((c) => fromCast(c, known));
  }

  // Cashtags: search each hot ticker, then merge.
  const byId = new Map<string, Post>();
  let next = 0;
  let okCalls = 0;
  const worker = async () => {
    while (next < tickers.length) {
      const t = tickers[next++];
      try {
        const json = await neynar<{ result?: { casts?: NeynarCast[] } }>(
          "/cast/search",
          { q: `$${t}`, mode: "literal", sort_type: "desc_chron", limit: "12" },
          key,
        );
        okCalls++;
        for (const c of json.result?.casts ?? []) {
          const p = fromCast(c, known);
          if (p.tickers.length && !isPairNoise(p.text, p.tickers)) byId.set(p.id, p);
        }
      } catch {}
    }
  };
  await Promise.all(Array.from({ length: CONCURRENCY }, worker));
  if (okCalls === 0) throw new Error("Neynar search failed");
  return [...byId.values()];
}

export async function getFarcasterPosts(args: {
  mode: Mode;
  fid: number | null;
  tickers: string[];
  known: string[];
}): Promise<SourceResult> {
  if (!process.env.NEYNAR_API_KEY) return { posts: [], status: "not_configured" };
  try {
    return {
      posts: await loadFarcaster(args.mode, args.fid, args.tickers, args.known),
      status: "ok",
    };
  } catch (e) {
    return { posts: [], status: "error", message: e instanceof Error ? e.message : "failed" };
  }
}

// ---------- X ----------

type XTweet = {
  id: string;
  text: string;
  created_at?: string;
  author_id?: string;
  public_metrics?: { like_count?: number; retweet_count?: number; reply_count?: number };
};
type XUser = { id: string; username: string; name: string; profile_image_url?: string };

async function loadX(
  mode: Mode,
  handles: string[],
  tickers: string[],
  knownList: string[],
): Promise<Post[]> {
  "use cache";
  cacheLife({ stale: 60, revalidate: 120, expire: 600 });
  const token = process.env.X_BEARER_TOKEN!;
  const known = new Set(knownList);

  const query =
    mode === "mine" && handles.length
      ? `(${handles.map((h) => `from:${h}`).join(" OR ")}) -is:retweet`
      : `(${tickers.map((t) => `$${t}`).join(" OR ")}) -is:retweet lang:en`;

  const url = new URL(`${X_API}/tweets/search/recent`);
  url.searchParams.set("query", query);
  url.searchParams.set("max_results", "50");
  url.searchParams.set("tweet.fields", "created_at,public_metrics,author_id");
  url.searchParams.set("expansions", "author_id");
  url.searchParams.set("user.fields", "username,name,profile_image_url");
  const res = await fetch(url, { headers: { Authorization: `Bearer ${token}` } });
  if (!res.ok) {
    const body = await res.text().catch(() => "");
    throw new Error(`X returned ${res.status}${body ? `: ${body.slice(0, 120)}` : ""}`);
  }
  const json = (await res.json()) as { data?: XTweet[]; includes?: { users?: XUser[] } };
  const users = new Map((json.includes?.users ?? []).map((u) => [u.id, u]));

  return (json.data ?? []).map((t): Post => {
    const u = t.author_id ? users.get(t.author_id) : undefined;
    return {
      id: `x:${t.id}`,
      source: "x",
      text: t.text,
      author: {
        name: u?.name ?? "X user",
        handle: u?.username ?? "i",
        avatar: u?.profile_image_url,
      },
      timestamp: t.created_at ?? new Date().toISOString(),
      likes: t.public_metrics?.like_count ?? 0,
      reposts: t.public_metrics?.retweet_count ?? 0,
      replies: t.public_metrics?.reply_count ?? 0,
      url: `https://x.com/${u?.username ?? "i"}/status/${t.id}`,
      tickers: extractTickers(t.text, known),
    };
  });
}

export async function getXPosts(args: {
  mode: Mode;
  handles: string[];
  tickers: string[];
  known: string[];
}): Promise<SourceResult> {
  if (!process.env.X_BEARER_TOKEN) return { posts: [], status: "not_configured" };
  if (args.mode === "mine" && args.handles.length === 0) {
    return { posts: [], status: "ok", message: "Add the X accounts you follow to see their posts." };
  }
  try {
    return {
      posts: await loadX(args.mode, args.handles, args.tickers, args.known),
      status: "ok",
    };
  } catch (e) {
    return { posts: [], status: "error", message: e instanceof Error ? e.message : "failed" };
  }
}

// ---------- Callers (mirror baskets) ----------

/**
 * How often one account mentioned each known ticker in the last 7 days.
 * Returns {} when the account has no stock posts or the source is off.
 */
export async function getCallerWeights(args: {
  source: "farcaster" | "x";
  handle: string;
  known: string[];
}): Promise<{ weights: Record<string, number>; posts: number; status: SourceResult["status"]; message?: string }> {
  let res: SourceResult;
  if (args.source === "farcaster") {
    if (!process.env.NEYNAR_API_KEY) return { weights: {}, posts: 0, status: "not_configured" };
    const fid = await resolveFid(args.handle.toLowerCase());
    if (!fid) return { weights: {}, posts: 0, status: "error", message: "Farcaster user not found" };
    try {
      res = { posts: await loadFarcasterUser(fid, args.known), status: "ok" };
    } catch (e) {
      res = { posts: [], status: "error", message: e instanceof Error ? e.message : "failed" };
    }
  } else {
    res = await getXPosts({ mode: "mine", handles: [args.handle], tickers: [], known: args.known });
  }

  const cutoff = Date.now() - 7 * 24 * 3600 * 1000;
  const weights: Record<string, number> = {};
  let posts = 0;
  for (const p of res.posts) {
    if (Date.parse(p.timestamp) < cutoff || p.tickers.length === 0) continue;
    posts++;
    for (const t of p.tickers) weights[t] = (weights[t] ?? 0) + 1;
  }
  return { weights, posts, status: res.status, message: res.message };
}

async function loadFarcasterUser(fid: number, knownList: string[]): Promise<Post[]> {
  "use cache";
  cacheLife({ stale: 120, revalidate: 600, expire: 3600 });
  const json = await neynar<{ casts?: NeynarCast[] }>(
    "/feed/user/casts",
    { fid: String(fid), limit: "50", include_replies: "false" },
    process.env.NEYNAR_API_KEY!,
  );
  const known = new Set(knownList);
  return (json.casts ?? []).map((c) => fromCast(c, known));
}
