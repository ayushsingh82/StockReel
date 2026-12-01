// Turns "tickers you scrolled past" into a dollar split.
export const MIN_LEG_USD = 0.5;
export const MAX_LEGS = 6;

export type Leg = { ticker: string; usd: number; share: number };

/**
 * Split `total` USD across tickers by mention weight (square-rooted so one
 * loud ticker can't swallow the basket). Every leg gets at least MIN_LEG_USD;
 * the rest is shared out by weight and the cents add up to exactly `total`.
 */
export function allocate(weights: Record<string, number>, total: number): Leg[] {
  const maxLegs = Math.min(MAX_LEGS, Math.floor(total / MIN_LEG_USD));
  const top = Object.entries(weights)
    .filter(([, w]) => w > 0)
    .sort((a, b) => b[1] - a[1])
    .slice(0, maxLegs);
  if (top.length === 0) return [];

  const cents = Math.round(total * 100);
  const min = Math.round(MIN_LEG_USD * 100);
  const w = top.map(([, v]) => Math.sqrt(v));
  const fixed = new Array<boolean>(top.length).fill(false);
  const out = new Array<number>(top.length).fill(0);

  // Pin legs that would fall under the minimum, then re-split the rest.
  for (let pass = 0; pass <= top.length; pass++) {
    const pinned = fixed.filter(Boolean).length * min;
    const sumW = w.reduce((s, x, i) => (fixed[i] ? s : s + x), 0);
    let again = false;
    for (let i = 0; i < top.length; i++) {
      if (fixed[i]) continue;
      out[i] = ((cents - pinned) * w[i]) / sumW;
      if (out[i] < min) {
        fixed[i] = true;
        again = true;
      }
    }
    if (!again) break;
  }
  const legs = out.map((v, i) => (fixed[i] ? min : Math.floor(v)));
  legs[0] += cents - legs.reduce((s, v) => s + v, 0); // leftover cents to the top leg

  return top.map(([ticker], i) => ({
    ticker,
    usd: legs[i] / 100,
    share: legs[i] / cents,
  }));
}

export type SharedLeg = { ticker: string; usd: number };

/** Parse "NVDA:5,TSLA:3" (share-link format). Invalid parts are dropped. */
export function parseBasket(raw: string | null | undefined, maxTotal = 25): SharedLeg[] {
  const legs: SharedLeg[] = [];
  let sum = 0;
  for (const part of (raw ?? "").split(",").slice(0, MAX_LEGS)) {
    const [t, v] = part.split(":");
    const usd = Math.round(Number(v) * 100) / 100;
    if (!/^[A-Z]{1,6}$/.test(t ?? "") || !(usd >= MIN_LEG_USD) || sum + usd > maxTotal) continue;
    legs.push({ ticker: t, usd });
    sum += usd;
  }
  return legs;
}

export function basketParam(legs: SharedLeg[]): string {
  return legs.map((l) => `${l.ticker}:${l.usd}`).join(",");
}
