// DEX market data for tokenized stocks, from GeckoTerminal (free, no key).
// One call covers 30 tokens and, with include=top_pools, also returns the
// price change of each token's biggest pool.
import { cacheLife } from "next/cache";
import { promises as fs } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { boostOf, getChatter, type Chatter } from "@/lib/casts";
import type { TokenizedStock } from "@/lib/stocks";

export type Market = {
  priceUsd: number;
  change24hPct: number | null; // null when we can't trust the pool's sign
  volume24hUsd: number;
  liquidityUsd: number;
  topPool: string | null; // pool where our token is the base token
};

export type RankedStock = TokenizedStock &
  Market & { score: number; chatter: Chatter | null };

const API = "https://api.geckoterminal.com/api/v2/networks/base/tokens/multi";
const BATCH = 30;
const CONCURRENCY = 3; // GeckoTerminal free tier is ~30 calls/min

// Below these, a DEX price is not trustworthy (e.g. NIOc: ~$31k liquidity,
// ~$7 of volume).
export const MIN_LIQUIDITY_USD = 50_000;
export const MIN_VOLUME_24H_USD = 10_000;

type GtToken = {
  attributes: {
    address: string;
    price_usd: string | null;
    total_reserve_in_usd: string | null;
    volume_usd: { h24: string | null };
  };
  relationships?: { top_pools?: { data?: { id: string }[] } };
};
type GtPool = {
  id: string;
  attributes: {
    address?: string;
    base_token_price_usd: string | null;
    price_change_percentage?: { h24?: string | null };
  };
};

const num = (v: string | null | undefined) => {
  const n = v == null ? NaN : Number(v);
  return Number.isFinite(n) ? n : null;
};

async function fetchBatch(
  addresses: string[],
  out: Map<string, Market>,
  retry = true,
) {
  const url = `${API}/${addresses.join(",")}?include=top_pools`;
  const res = await fetch(url, {
    headers: { Accept: "application/json" },
  });
  if (res.status === 429 && retry) {
    // Rate limited: wait once, then try this batch again.
    await new Promise((r) => setTimeout(r, 2500));
    return fetchBatch(addresses, out, false);
  }
  if (!res.ok) return; // keep whatever else we got
  const json = (await res.json()) as { data?: GtToken[]; included?: GtPool[] };
  const pools = new Map((json.included ?? []).map((p) => [p.id, p]));

  for (const t of json.data ?? []) {
    const price = num(t.attributes.price_usd);
    if (price == null) continue;

    // Only trust the pool's % change if our token is the pool's base token
    // (otherwise the sign is flipped). Check by comparing prices.
    let change: number | null = null;
    let topPool: string | null = null;
    const poolId = t.relationships?.top_pools?.data?.[0]?.id;
    const pool = poolId ? pools.get(poolId) : undefined;
    const basePrice = num(pool?.attributes.base_token_price_usd);
    if (pool && basePrice != null && Math.abs(basePrice - price) / price < 0.05) {
      change = num(pool.attributes.price_change_percentage?.h24);
      topPool = pool.attributes.address ?? null;
    }

    out.set(t.attributes.address.toLowerCase(), {
      priceUsd: price,
      change24hPct: change,
      volume24hUsd: num(t.attributes.volume_usd.h24) ?? 0,
      liquidityUsd: num(t.attributes.total_reserve_in_usd) ?? 0,
      topPool,
    });
  }
}

// Cached with Next's shared cache (not a module variable): the page and the
// API routes live in separate bundles and would otherwise each refetch,
// which blows through GeckoTerminal's ~30 calls/min free limit.
async function fetchAll(addresses: string[]): Promise<Map<string, Market>> {
  const out = new Map<string, Market>();
  const batches: string[][] = [];
  for (let i = 0; i < addresses.length; i += BATCH) {
    batches.push(addresses.slice(i, i + BATCH));
  }
  let next = 0;
  const worker = async () => {
    while (next < batches.length) {
      const batch = batches[next++];
      await fetchBatch(batch, out).catch(() => {});
    }
  };
  await Promise.all(Array.from({ length: CONCURRENCY }, worker));

  // Throwing keeps an empty (rate-limited) result out of the cache.
  if (out.size === 0) throw new Error("GeckoTerminal returned no data");
  return out;
}

export async function getMarketData(
  addresses: string[],
): Promise<Map<string, Market>> {
  "use cache";
  cacheLife({ stale: 60, revalidate: 300, expire: 3600 });
  return fetchAll(addresses);
}

// Disk snapshot used by the feed page. Next's dev cache is wiped on every
// code change, which made each reload wait ~10s on GeckoTerminal. The
// snapshot survives that: fresh (<5 min) is served as is, older (<30 min)
// is served instantly while a refresh runs in the background.
const SNAPSHOT = join(tmpdir(), "stock-reels-market.json");
const FRESH_MS = 5 * 60_000;
const STALE_MS = 30 * 60_000;
let refreshing = false;

async function saveSnapshot(m: Map<string, Market>) {
  try {
    await fs.writeFile(SNAPSHOT, JSON.stringify({ at: Date.now(), entries: [...m] }));
  } catch {}
}

async function getMarketSnapshot(addresses: string[]): Promise<Map<string, Market>> {
  try {
    const raw = JSON.parse(await fs.readFile(SNAPSHOT, "utf8")) as {
      at: number;
      entries: [string, Market][];
    };
    const age = Date.now() - raw.at;
    if (age < STALE_MS && raw.entries.length > 0) {
      if (age >= FRESH_MS && !refreshing) {
        refreshing = true;
        fetchAll(addresses)
          .then(saveSnapshot)
          .catch(() => {})
          .finally(() => {
            refreshing = false;
          });
      }
      return new Map(raw.entries);
    }
  } catch {}
  const fresh = await fetchAll(addresses);
  await saveSnapshot(fresh);
  return fresh;
}

/** Market activity score: bigger volume and bigger moves rank higher. */
export function scoreOf(m: Market): number {
  const move = Math.abs(m.change24hPct ?? 0);
  return Math.log10(m.volume24hUsd + 1) * 10 + Math.min(move, 15) * 2;
}

export async function getRankedStocks(
  stocks: TokenizedStock[],
  limit = 25,
): Promise<RankedStock[]> {
  let market: Map<string, Market>;
  try {
    market = await getMarketSnapshot(stocks.map((s) => s.address));
  } catch {
    return []; // rate limited or down, and nothing cached yet
  }
  const candidates = stocks
    .filter((s) => s.pausedFeatures.length === 0)
    .flatMap((s) => {
      const m = market.get(s.address.toLowerCase());
      if (!m) return [];
      if (m.liquidityUsd < MIN_LIQUIDITY_USD) return [];
      if (m.volume24hUsd < MIN_VOLUME_24H_USD) return [];
      return [{ ...s, ...m, score: scoreOf(m) }];
    })
    .sort((a, b) => b.score - a.score);

  // Farcaster boost: only look up chatter for the strongest candidates. The
  // ticker is the token symbol without its trailing "c" (NVDAc -> NVDA).
  const pool = candidates.slice(0, Math.max(limit * 2, 40));
  const chatter = await getChatter(
    pool.map((s) => s.symbol.replace(/c$/, "")),
  ).catch(() => ({}) as Record<string, Chatter>);

  return pool
    .map((s) => {
      const c = chatter[s.symbol.replace(/c$/, "")] ?? null;
      return { ...s, chatter: c, score: s.score + boostOf(c ?? undefined) };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);
}

/** US cash session, Mon-Fri 9:30-16:00 New York time. Ignores holidays. */
export function isUsMarketOpen(now = new Date()): boolean {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "America/New_York",
    weekday: "short",
    hour: "numeric",
    minute: "numeric",
    hour12: false,
  }).formatToParts(now);
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? "";
  const day = get("weekday");
  if (day === "Sat" || day === "Sun") return false;
  const mins = (Number(get("hour")) % 24) * 60 + Number(get("minute"));
  return mins >= 9 * 60 + 30 && mins < 16 * 60;
}
