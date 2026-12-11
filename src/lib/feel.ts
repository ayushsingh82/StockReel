// Community coins launched on Feel.cash and paired with a tokenized stock.
// Public API v1, no key, 120 requests per minute per IP. It has no filter by
// pair, so we read the newest launches and group them ourselves.
// https://docs.feel.cash/developers-and-integrators/api.md
import { cacheLife } from "next/cache";

export type FeelCoin = {
  address: string;
  symbol: string;
  url: string;
  holders: number;
  marketCapUsd: number | null;
};

type Launch = {
  contractAddress: string;
  symbol: string;
  url: string;
  officialFeelLaunch: boolean;
  market?: { numeraireAddress?: string | null } | null;
  metrics?: {
    holders?: number | null;
    marketCapUsd?: number | null;
    volume24hUsd?: number | null;
  } | null;
};

const API = "https://api.feel.cash/v1/launches?chain=base&limit=100";
const MAX_PAGES = 30;
const PER_STOCK = 3;
// Most launches only ever have their creator. Hide those.
const MIN_HOLDERS = 10;

// Keyed by the paired token's address (lowercase). Every pair is kept here;
// the route only serves addresses from the stock catalog.
async function buildIndex(): Promise<Record<string, FeelCoin[]>> {
  const out: Record<string, FeelCoin[]> = {};
  let cursor: string | null = null;
  for (let page = 0; page < MAX_PAGES; page++) {
    const res: Response = await fetch(
      cursor ? `${API}&cursor=${encodeURIComponent(cursor)}` : API,
      { headers: { Accept: "application/json" }, signal: AbortSignal.timeout(10_000) },
    ).catch(() => new Response(null, { status: 504 }));
    if (!res.ok) {
      // A failed first page must not be cached as "no coins".
      if (page === 0) throw new Error(`Feel.cash returned ${res.status}`);
      break;
    }
    const json = (await res.json()) as {
      launches: Launch[];
      pagination?: { nextCursor?: string | null };
    };
    for (const l of json.launches) {
      const pair = l.market?.numeraireAddress?.toLowerCase();
      const holders = l.metrics?.holders ?? 0;
      if (!pair || !l.officialFeelLaunch || holders < MIN_HOLDERS) continue;
      if (!l.url.startsWith("https://feel.cash/")) continue;
      (out[pair] ??= []).push({
        address: l.contractAddress,
        symbol: l.symbol.slice(0, 12),
        url: l.url,
        holders,
        marketCapUsd: l.metrics?.marketCapUsd ?? null,
      });
    }
    cursor = json.pagination?.nextCursor ?? null;
    if (!cursor) break;
  }
  for (const pair of Object.keys(out)) {
    out[pair] = out[pair].sort((a, b) => b.holders - a.holders).slice(0, PER_STOCK);
  }
  return out;
}

export async function getFeelIndex() {
  "use cache";
  cacheLife({ stale: 300, revalidate: 900, expire: 3600 });
  return buildIndex();
}
