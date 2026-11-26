# Phase 0 Findings: the buy route

Checked on Nov 23, 2026 against live Base mainnet data. Nothing here was a real trade; no wallet was used.

## Result

**There is a working buy route.** Tokenized stocks trade against USDC on Base DEXs, and the Velora (formerly ParaSwap) aggregator API quotes and builds swaps for them with no API key.

## What I found

1. **Pools exist, with real liquidity.** From GeckoTerminal (Base):

   | Token | Biggest pool | Liquidity | 24h volume |
   |---|---|---|---|
   | NVDAc | Aerodrome Slipstream NVDAc/USDC | about $1.78M | about $24M |
   | ANTc | Aerodrome Slipstream ANTc/USDC | about $1.03M | about $5.3M |
   | TSLAc | Aerodrome Slipstream TSLAc/USDC | about $413k | about $7.3M |
   | AAPLc | Aerodrome Slipstream AAPLc/USDC | about $385k | about $6.3M |
   | CRCLc | Aerodrome Slipstream CRCLc/USDC | about $225k | about $114k |

   Uniswap v3 and v4 pools exist too, but they are much smaller.

2. **Direct Aerodrome quoting failed.** The NVDAc pool comes from a factory (`0x9CB2...7a76`) that the standard Slipstream QuoterV2 I tried does not know, so every quote reverted. Going direct to Aerodrome would need the newer router and quoter addresses. I did not chase this.

3. **Velora works.** For $1 USDC to NVDAc, `GET /prices` returned a route (about 0.00735 NVDAc) and `POST /transactions/8453` returned a ready-to-sign transaction. The router and approval target is `0x6a000f20005980200259b80c5102003040001068`. Quoted gas was about $0.003.

4. **Coverage on a sample of 12 tokens (the largest by supply):** 11 had a route, 1 (AMCc) returned "No routes found with enough liquidity". Routes went through Aerodrome (`aerocl` / `aerodromeslipstreamfactory3`), `metric-v1`, Uniswap v3 and PancakeSwap v3. I did not test all 415 tokens.

5. **Odos was blocked** (error 1033), so Velora is the one that works from here.

6. **Token facts:** NVDAc has 8 decimals, and `uiMultiplier()` returns about 1.0005. The token is a precompile, so `cast code` returns almost nothing. That is expected per the Base docs.

## Decision

Use **Velora** for the one-tap buy:
- Server route `/api/quote` calls `/prices` for USDC to token.
- The client then calls `/transactions/8453` with the user's address and sends the result.
- Approve USDC to the Velora proxy first, batched with the swap via `wallet_sendCalls` where supported.
- Append the Builder Code to the transaction.
- Only show **Buy** on a card when `/prices` returns a route. This handles tokens like AMCc automatically.

## Still unverified

- A real swap executed from a wallet (needs a funded test wallet).
- Whether appending the Builder Code `dataSuffix` to Velora calldata is safe. It should be, since the suffix is trailing bytes, but test it with a real tx.
- `wallet_sendCalls` batching inside real Farcaster clients.
- Velora rate limits at demo time (cache quotes briefly).
- Coverage across all 415 tokens.
- Whether Velora's API terms allow our use. Check before launch.
- The non-U.S. eligibility restriction. The swap itself is permissionless onchain, but the docs say these tokens are for eligible jurisdictions outside the U.S.

## Fallback

If Velora fails or is rate-limited at demo time, use the Farcaster `swapToken` action (opens the host's swap form with pre-filled tokens) so the demo still works.

---

# Phase 0 Findings, part 2: cast source and price source

Checked on Nov 23, 2026. Live data, no real accounts used.

## Cast source

**Options tested**

| Source | Works? | Notes |
|---|---|---|
| Neynar `cast/search` | Yes, with a key | Without a key it answers 402 (x402 payment, about $0.01 per call). With the public docs demo key it works but is limited to **6 requests per 60s**. A real key is needed for the app. Supports `mode=literal` and `sort_type=desc_chron`, returns likes and recasts per cast. |
| `client.farcaster.xyz/v2/search-casts` | Yes, no key | Unofficial and undocumented, so it can break or be blocked. Results are relevance-ordered, not newest-first. Fine for prototyping, not for the submission. |
| Pinata hub | No | Did not respond. |

**The bigger finding: Farcaster stock chatter is thin.** Counts from the newest 100 casts per cashtag (Neynar, newest first):

| Cashtag | Casts in last 24h | Last 7 days | Newest cast |
|---|---|---|---|
| $NVDA | 3 | 26 | 8h ago |
| $TSLA | 0 | 1 | 105h ago |
| $AAPL | 0 | 0 | 449h ago |
| $MSTR | 0 | 0 | 194h ago |

(I hit the rate limit before testing $COIN, $GOOGL, $AMZN, $META, $CRCL and $HOOD, so those are unknown.)

So "trending on Farcaster" alone will give an empty or near-empty feed. Only a handful of tickers have any recent talk, and a lot of what matches is noise (for example a post about a crypto pool that mentions `$NVDA/USDG`).

**Decision:** do not rely on Farcaster mentions as the main ranking.
- Rank mainly by **market activity**: 24h price change, volume and liquidity from the DEX pools. This always has data and is live 24/7.
- Use Farcaster mentions as a **boost and a "why" label**: if a ticker has a recent cast, show it on the card and move the card up.
- Keep `$NVDA` and similar tickers that do have chatter at the front for the demo.
- Because the feed will not be social-driven on its own, the "Trendr" claim in the pitch must be softened or the angle reworked. This matters for the idea itself. Flag for the "make the idea better" pass.
- Get a real Neynar API key. Cache results server-side, since 6 req/min will not survive more than a few users.

## Price source

| Source | Coverage | Live? | Verdict |
|---|---|---|---|
| Coinbase API `nav_price` | **13 of 415** tokens | Updated about every 10 min in market hours (timestamps from today) | Reference only |
| Chainlink feeds on Base | 10 tickers | 24/5, holds last value off-hours | Reference only. NVDA read onchain: $136.11, updated 54 min earlier |
| GeckoTerminal `tokens/multi` | All 30 top tokens I asked for (30 addresses per call, free) | 24/7 from DEX trades | **Primary price source** |
| GeckoTerminal pool endpoint | Per pool | 24/7 | Gives `price_change_percentage` for 5m, 15m, 30m, 1h, 6h and 24h, plus volume and liquidity |
| Velora `/prices` | Anything with a route | 24/7 | Use for the exact buy quote |

Cross-check: NVDAc DEX price was $135.54 against Chainlink $136.11, which is within about 0.4%.

**Decision:**
1. Card price and 24h change: GeckoTerminal (DEX price), cached 30-60 seconds.
2. Buy sheet: the Velora quote, which is the real executable number.
3. Where Chainlink or `nav_price` exists, show it as a small "reference" value, and flag a large gap to the DEX price.
4. Hide or deprioritize tokens with low liquidity or no recent volume. Example: NIOc showed about $31k liquidity and about $7 of 24h volume, so its price is not trustworthy.
5. Weekend or off-hours: DEX prices keep moving but the underlying market is closed, so label cards "market closed" instead of "live".

**Rate limits:** GeckoTerminal free tier is about 30 calls per minute. With 30 tokens per call, one call per minute covers the whole feed.

## Still open from Phase 0
- Farcaster wallet check: `wallet_sendCalls` in a real client.
- Builder Code registration on the Base Dashboard.
- Partner support group question.
- A funded test wallet for a real $1 swap.

## Neynar pricing (checked Nov 23, 2026)

Source: `docs.neynar.com` rate-limits and credits pages.

- **Free plan is enough for us.** 10M credits per month, 600 requests per minute per endpoint, 1000 per minute across all endpoints, and it includes all read and write APIs.
- **Cast search is limited more tightly:** 120 requests per minute on Free (240 on Scale).
- **Paid plans:** Scale is $249/mo (60M credits). Starter ($9) and Growth ($49) are no longer offered to new customers.
- **Credit cost of cast search is not listed** on the credits page. Other cast calls cost 2 to 50 credits, so at our volume (a handful of searches per minute, cached) 10M credits should not be a concern. Confirm in the dashboard after signing up.
- **The 6 requests/min limit I hit earlier was the shared demo key,** not the Free plan.
- **Plan:** sign up on the Free plan, put the key in `.env.local` as `NEYNAR_API_KEY`, call it only from server route handlers, and cache results for several minutes.
- Signing up needs the user's own account, so that step is manual.

---

# Phase 0 Findings, part 3: Farcaster wallet check (Nov 23, 2026)

Checked from the Farcaster mini app docs and by simulating on Base. **Not tested in a real Farcaster client.**

**From the docs**
- The Farcaster Wallet supports EIP-5792 `wallet_sendCalls` (since July 25, 2025). It is the documented way to do "approve and swap" in one confirmation.
- Calls run **in order, not atomically**, and there is **no paymaster** (no gas sponsorship). If the swap fails after the approval succeeds, the approval stays. It is limited to the exact amount of the buy.
- The docs do not list the `dataSuffix` wallet capability, so the Builder Code could be dropped silently if we relied on it.
- `wallet_getCallsStatus` support is not documented, so waiting on the batch may not work.
- The wallet works on all EVM chains Farcaster supports, and the manifest can require Base with `requiredChains: ["eip155:8453"]`.

**Simulation (Base mainnet, `eth_call` with state overrides)**
- A $1 USDC to NVDAc swap built by Velora succeeded with the USDC balance and allowance overridden. The result was 0.00734037 NVDAc.
- The same swap with the Builder Code suffix appended to the calldata returned **identical output**. So Velora's router accepts the trailing bytes.
- With no allowance the call reverted, so the test is meaningful.

**Changes made**
- The Builder Code suffix is now appended to the swap calldata directly. The wallet capability is no longer used (it could have been ignored, or applied twice).
- If waiting on the batch fails and the id is a transaction hash, the app watches that hash instead.
- If the wallet has no `wallet_sendCalls`, the app falls back to two plain transactions.
- The manifest now requires Base (`requiredChains`).

**Still unverified:** real behavior inside a Farcaster client (Warpcast, Base App and others), including how the batch status comes back.
