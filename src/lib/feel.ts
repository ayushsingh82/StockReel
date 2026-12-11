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
  image: string | null;
  volume24hUsd: number;
};

type Launch = {
  contractAddress: string;
  symbol: string;
  imageThumbnailUrl?: string | null;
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
        // Only Feel's own image host.
        image: l.imageThumbnailUrl?.startsWith("https://cdn.feel.cash/") ? l.imageThumbnailUrl : null,
        volume24hUsd: l.metrics?.volume24hUsd ?? 0,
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

// Feel.cash's tokenized-stock data: the real share price and who lists it.
export type FeelStock = {
  sharePriceUsd: number;
  session: string;
  issuers: number;
  chains: number;
  url: string;
};

export async function getFeelStock(ticker: string): Promise<FeelStock | null> {
  "use cache";
  cacheLife({ stale: 60, revalidate: 300, expire: 3600 });
  const res = await fetch(`https://api.feel.cash/v1/stocks/${encodeURIComponent(ticker)}`, {
    headers: { Accept: "application/json" },
    signal: AbortSignal.timeout(10_000),
  });
  if (res.status === 404) return null;
  // Throwing keeps a temporary failure out of the cache.
  if (!res.ok) throw new Error(`Feel.cash returned ${res.status}`);
  const { company: c } = (await res.json()) as {
    company?: { url?: string; issuers?: string[]; chains?: string[]; sharePrice?: { usd?: number; session?: string } };
  };
  if (!c?.sharePrice?.usd || !c.url?.startsWith("https://feel.cash/")) return null;
  return {
    sharePriceUsd: c.sharePrice.usd,
    session: c.sharePrice.session ?? "",
    issuers: c.issuers?.length ?? 0,
    chains: c.chains?.length ?? 0,
    url: c.url,
  };
}
