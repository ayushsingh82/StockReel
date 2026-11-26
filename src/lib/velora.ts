// Velora (formerly ParaSwap) aggregator: price quotes for USDC -> stock token
// on Base. No API key needed. The transaction-building step comes later,
// once a wallet address is available.

export const BASE_CHAIN_ID = 8453;
export const USDC = {
  address: "0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913",
  decimals: 6,
} as const;

// Hard cap per buy, for risk and compliance. Raise or lower it with
// NEXT_PUBLIC_MAX_BUY_USD; the quote and swap routes both enforce it.
export const MAX_BUY_USD = Number(process.env.NEXT_PUBLIC_MAX_BUY_USD ?? 25);
export const DEFAULT_SLIPPAGE_BPS = 100; // 1%

const API = "https://api.paraswap.io";

export type Quote = {
  token: string;
  usdIn: number;
  tokenOut: number; // token units (not shares)
  minTokenOut: number; // after slippage bound
  sharesOut: number; // tokenOut x multiplier
  execPriceUsd: number; // USD paid per token
  gasUsd: number | null;
  venue: string | null; // e.g. aerodromeslipstreamfactory3
  spender: string; // Velora proxy: USDC approval target
  slippageBps: number;
  quotedAt: number;
};

type PriceRoute = {
  destAmount: string;
  gasCostUSD?: string;
  tokenTransferProxy: string;
  bestRoute?: {
    swaps?: { swapExchanges?: { exchange?: string }[] }[];
  }[];
};

export class NoRouteError extends Error {}

export async function getBuyQuote(args: {
  token: string;
  decimals: number;
  multiplier?: number;
  usd: number;
  slippageBps?: number;
}): Promise<Quote> {
  const slippageBps = args.slippageBps ?? DEFAULT_SLIPPAGE_BPS;
  const amount = BigInt(Math.round(args.usd * 10 ** USDC.decimals));

  const url = new URL(`${API}/prices`);
  url.searchParams.set("srcToken", USDC.address);
  url.searchParams.set("srcDecimals", String(USDC.decimals));
  url.searchParams.set("destToken", args.token);
  url.searchParams.set("destDecimals", String(args.decimals));
  url.searchParams.set("amount", amount.toString());
  url.searchParams.set("side", "SELL");
  url.searchParams.set("network", String(BASE_CHAIN_ID));

  const res = await fetch(url);
  if (!res.ok) {
    const body = await res.text().catch(() => "");
    if (body.includes("No routes found")) {
      throw new NoRouteError("No route with enough liquidity");
    }
    throw new Error(`Velora returned ${res.status}`);
  }
  const { priceRoute } = (await res.json()) as { priceRoute: PriceRoute };

  const tokenOut = Number(priceRoute.destAmount) / 10 ** args.decimals;
  if (!(tokenOut > 0)) throw new NoRouteError("Empty quote");

  return {
    token: args.token,
    usdIn: args.usd,
    tokenOut,
    minTokenOut: tokenOut * (1 - slippageBps / 10_000),
    sharesOut: tokenOut * (args.multiplier ?? 1),
    execPriceUsd: args.usd / tokenOut,
    gasUsd: priceRoute.gasCostUSD ? Number(priceRoute.gasCostUSD) : null,
    venue:
      priceRoute.bestRoute?.[0]?.swaps?.[0]?.swapExchanges?.[0]?.exchange ??
      null,
    spender: priceRoute.tokenTransferProxy,
    slippageBps,
    quotedAt: Date.now(),
  };
}

export type SwapTx = {
  to: `0x${string}`;
  data: `0x${string}`;
  value: string;
  chainId: number;
};

/**
 * Build the swap transaction for a user. `ignoreChecks` is on because the
 * USDC approval is sent in the same batch, so the allowance does not exist
 * yet when we build the calldata.
 */
export async function buildSwapTx(args: {
  token: string;
  decimals: number;
  usd: number;
  userAddress: string;
  slippageBps?: number;
}): Promise<{ tx: SwapTx; spender: string; usdcAmount: string }> {
  const slippageBps = args.slippageBps ?? DEFAULT_SLIPPAGE_BPS;
  const amount = BigInt(Math.round(args.usd * 10 ** USDC.decimals)).toString();

  const priceUrl = new URL(`${API}/prices`);
  priceUrl.searchParams.set("srcToken", USDC.address);
  priceUrl.searchParams.set("srcDecimals", String(USDC.decimals));
  priceUrl.searchParams.set("destToken", args.token);
  priceUrl.searchParams.set("destDecimals", String(args.decimals));
  priceUrl.searchParams.set("amount", amount);
  priceUrl.searchParams.set("side", "SELL");
  priceUrl.searchParams.set("network", String(BASE_CHAIN_ID));
  const priceRes = await fetch(priceUrl, { cache: "no-store" });
  if (!priceRes.ok) throw new NoRouteError("No route with enough liquidity");
  const { priceRoute } = (await priceRes.json()) as {
    priceRoute: PriceRoute;
  };

  const txRes = await fetch(
    `${API}/transactions/${BASE_CHAIN_ID}?ignoreChecks=true`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        srcToken: USDC.address,
        srcDecimals: USDC.decimals,
        destToken: args.token,
        destDecimals: args.decimals,
        srcAmount: amount,
        slippage: slippageBps,
        priceRoute,
        userAddress: args.userAddress,
      }),
      cache: "no-store",
    },
  );
  if (!txRes.ok) throw new Error(`Velora returned ${txRes.status} building tx`);
  const tx = (await txRes.json()) as SwapTx;

  return {
    tx: { to: tx.to, data: tx.data, value: tx.value, chainId: tx.chainId },
    spender: priceRoute.tokenTransferProxy,
    usdcAmount: amount,
  };
}
