// Live quotes for the buyable stocks, keyed by ticker (NVDAc -> NVDA).
import { getRankedStocks } from "@/lib/market";
import { getTokenizedStocks } from "@/lib/stocks";

export type Quote = {
  ticker: string;
  symbol: string;
  address: string;
  name: string;
  iconUrl?: string;
  priceUsd: number;
  change24hPct: number | null;
};

export async function getQuotes(): Promise<Record<string, Quote>> {
  const ranked = await getRankedStocks(await getTokenizedStocks(), 25);
  const out: Record<string, Quote> = {};
  for (const s of ranked) {
    const ticker = s.symbol.replace(/c$/, "");
    out[ticker] = {
      ticker,
      symbol: s.symbol,
      address: s.address,
      name: s.name,
      iconUrl: s.iconUrl,
      priceUsd: s.priceUsd,
      change24hPct: s.change24hPct,
    };
  }
  return out;
}
