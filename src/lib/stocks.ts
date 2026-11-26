import { cacheLife } from "next/cache";

// Coinbase Tokenized Stocks API (public, read-only, no key).
// Tokens are identified by contract address, never by ticker.

export type TokenizedStock = {
  address: string;
  symbol: string; // e.g. "NVDAc"
  name: string;
  decimals: number;
  iconUrl?: string;
  multiplier?: number;
  navPrice?: number; // reference value only, present for ~13 tokens
  navPriceUpdatedAt?: string;
  pausedFeatures: string[];
};

type RawToken = {
  contract_address: string;
  symbol: string;
  name: string;
  decimals: number;
  icon_url?: string;
  multiplier?: number;
  nav_price?: number;
  nav_price_updated_at?: string;
  paused_features?: string[];
};

const API = "https://api.coinbase.com/v1/tokenized-stocks";
function normalize(t: RawToken): TokenizedStock {
  return {
    address: t.contract_address,
    symbol: t.symbol,
    name: t.name,
    decimals: t.decimals,
    iconUrl: t.icon_url,
    multiplier: t.multiplier,
    navPrice: t.nav_price,
    navPriceUpdatedAt: t.nav_price_updated_at,
    pausedFeatures: t.paused_features ?? [],
  };
}

// Cached with Next's shared cache so the page and API routes reuse one list.
export async function getTokenizedStocks(): Promise<TokenizedStock[]> {
  "use cache";
  cacheLife({ stale: 300, revalidate: 600, expire: 3600 });

  const tokens: TokenizedStock[] = [];
  let pageToken: string | undefined;
  do {
    const url = new URL(API);
    url.searchParams.set("page_size", "500");
    if (pageToken) url.searchParams.set("page_token", pageToken);
    const res = await fetch(url);
    if (!res.ok) {
      throw new Error(`Tokenized Stocks API returned ${res.status}`);
    }
    const json = (await res.json()) as {
      tokens?: RawToken[];
      next_page_token?: string;
    };
    tokens.push(...(json.tokens ?? []).map(normalize));
    pageToken = json.next_page_token;
  } while (pageToken);

  return tokens;
}
