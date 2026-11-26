// Hourly closing prices for a pool, for the card sparkline.
import { cacheLife } from "next/cache";

const API = "https://api.geckoterminal.com/api/v2/networks/base/pools";

/** Last ~24 hourly closes in USD, oldest first. Throws on failure so a
 *  rate-limited call is never cached as "no data". */
export async function getSparkline(pool: string): Promise<number[]> {
  "use cache";
  cacheLife({ stale: 300, revalidate: 900, expire: 3600 });

  const url = `${API}/${pool}/ohlcv/hour?aggregate=1&limit=24&currency=usd`;
  let res = await fetch(url, { headers: { Accept: "application/json" } });
  if (res.status === 429) {
    await new Promise((r) => setTimeout(r, 2500));
    res = await fetch(url, { headers: { Accept: "application/json" } });
  }
  if (!res.ok) throw new Error(`GeckoTerminal ohlcv ${res.status}`);

  const json = (await res.json()) as {
    data?: { attributes?: { ohlcv_list?: number[][] } };
  };
  const closes = (json.data?.attributes?.ohlcv_list ?? [])
    .slice()
    .reverse() // API is newest first
    .map((c) => c[4])
    .filter((n) => Number.isFinite(n) && n > 0);
  if (closes.length < 2) throw new Error("not enough candles");
  return closes;
}
