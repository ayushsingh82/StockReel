# Architecture: Stock Reels

This is the first design. Anything marked **VERIFY** is not confirmed yet and is a Phase 0 task in `plan.md`.

## Overview

```
 Farcaster client (host)
   |  loads the mini app in a webview, provides wallet + haptics + share
   v
 Next.js app (Vercel)
   |-- UI (React): swipe feed of cards, buy sheet, notices
   |-- Route handlers (server):
   |     /api/stocks    token list (cached)
   |     /api/trending  ranked tickers from casts
   |     /api/price     price + freshness per token
   |-- /.well-known/farcaster.json   mini app manifest
   |
   |-- external reads
   |     Coinbase Tokenized Stocks API   token list, multiplier, NAV, icons
   |     Farcaster cast source (Neynar or hubs)   VERIFY
   |     Chainlink feeds on Base   prices for 10 tickers
   |
   '-- onchain writes (from the user's wallet, via the Farcaster provider)
         swap USDC -> stock token on Base via Velora aggregator (see phase0-findings.md)
         every tx carries the Builder Code as dataSuffix
```

## Components

### 1. Mini app shell
- Standard web app built with Next.js. It calls `sdk.actions.ready()` to hide the splash screen.
- Manifest at `/.well-known/farcaster.json` with the signed `accountAssociation`. Embed metadata uses the `fc:miniapp` meta tag (not the legacy `fc:frame`).
- Optional `requiredCapabilities: ["wallet.getEthereumProvider"]` so unsupported hosts do not load it.
- Base retired MiniKit and its own mini apps, so we do not use them. Source: `src/docs-ref/base_sdks_migrated-products.md`.

### 2. Token catalog (`/api/stocks`)
- Source: `GET https://api.coinbase.com/v1/tokenized-stocks` (public, no key, read-only). Paginated with `page_token`, up to 500 per page. 415 tokens at the time of writing.
- Fields we use: `contract_address`, `symbol`, `name`, `decimals`, `icon_url`, `multiplier`, `nav_price`, `nav_price_updated_at`, `paused_features`, `description`.
- Key everything by **contract address**. Symbols look like `APPc` (a `c` suffix), so a plain ticker like `AAPL` must be mapped to a token through the ISIN or name, not assumed.
- Cache on the server (for example 5-10 minutes). Fields can be missing, so treat every field as optional.

### 3. Trending engine (`/api/trending`)
- Input: market data (GeckoTerminal) as the main signal, plus recent casts from Neynar as a boost. Farcaster stock chatter is thin (only $NVDA had casts in the last day), so casts cannot be the main ranking. See `phase0-findings.md` part 2.
- Step 1, extract: cashtags (`$NVDA`), bare tickers, company names, then map to token addresses through the catalog.
- Step 2, score: mentions in a recent window, weighted by unique authors and engagement, with a recency decay. Simple and explainable beats clever here.
- Output: top N `{ token, score, topCast }` where `topCast` is the cast shown on the card.
- Fallback: if the source fails or is rate-limited, serve the last cached ranking so the demo never shows an empty feed.

### 4. Pricing (`/api/price`)
- Docs formula: `token price = underlying price x multiplier`. Chainlink feeds already report the multiplier-adjusted total-return value.
- Chainlink feeds on Base exist for **10 tickers only** (AAPL, AMZN, GOOGL, META, MSFT, MSTR, NVDA, SNDK, SPCX, TSLA). Read with `latestRoundData()`, 8 decimals.
- Feeds run 24/5 and hold the last value on weekends, holidays and during corporate actions. Always read `updatedAt` and show a freshness label. Do not present a frozen price as live.
- For the other tokens: use the API's `nav_price` where present (with its timestamp), or a DEX-derived price, or hide the card. **VERIFY** which one.
- The docs say `nav_price` is a reference value, not a bid/ask or an execution price. The buy sheet should quote the real swap output.

### 5. Buy flow (client)
1. User taps **Buy $1** on a card.
2. If this is the first buy, show the eligibility notice (non-US only, not financial advice).
3. Get the wallet from `sdk.wallet.getEthereumProvider()` and wrap it with wagmi.
4. Build the swap through the Velora API: `/prices` for the quote, then `/transactions/8453` for the calldata (router `0x6a000f20005980200259b80c5102003040001068`), with a slippage bound. Only show Buy on tokens where `/prices` returns a route. Details in `phase0-findings.md`.
5. Send approve + swap in one confirmation with `wallet_sendCalls` if the host supports it, otherwise two transactions.
6. Append the Builder Code on every write. In wagmi this must be passed **per call** as `dataSuffix`. Setting it in `createConfig` does not reach the connected wallet (Base docs, wagmi issue #5248).
7. Show pending, success (Basescan link) or a readable error.

### 6. Reading positions (optional)
- The API has no wallet endpoint. Read balances onchain with `balanceOfUI(account)`, which applies the multiplier. This gives units, not cost basis or P&L. Only trades made through our app could be tracked, and only in our own storage.

## Data flow for one card

```
casts -> extract tickers -> map to token address -> score -> top N
                                                      |
catalog (Coinbase API) ----> token info + icon -------+--> card
price (Chainlink / nav) ---> price + "updated 2h ago" -+
top cast ----------------------------------------------+
tap Buy -> swap tx (+ Builder Code) -> success + Basescan link
```

## Key decisions

| Decision | Choice | Why |
|---|---|---|
| Mini app platform | Farcaster Mini App spec | Base retired MiniKit; the Farcaster spec is current and has wallet support |
| Wallet layer | wagmi + viem over the Farcaster provider | Recommended by Base docs; works with `wallet_sendCalls` |
| Token identity | Contract address | Docs: symbols and names are mutable onchain |
| Chatter source | Farcaster first, X later | X API access is costly and slower to set up |
| Buy size | $1 fixed, capped | Low risk, simple demo, light compliance surface |
| State | No database for v1 | Cache in memory or edge; nothing user-specific to store |

## Risks and open questions

| Risk | Impact | Mitigation |
|---|---|---|
| No known buy route or thin liquidity | Core feature fails | Phase 0 check; fall back to `swapToken` action; only show Buy where a route works |
| Tokens are non-US only | Legal and UX risk | Clear notice; cap size; do not claim availability everywhere |
| Frozen prices on weekends | Misleading cards | Show freshness; label as closed/stale |
| Chainlink covers only 10 tickers | Missing prices | Use `nav_price` or hide cards without a price |
| Farcaster API limits | Empty feed in demo | Cache and serve last good ranking |
| Wallet capabilities differ by client | Buy flow breaks | Test in real clients; fall back to two transactions |
| Multiplier changes (splits, dividends) | Wrong share counts | Always apply the current multiplier |
| Vercel bot protection | Manifest fetch blocked | Turn it off for this project |
| Token pauses / policy blocks | Transfers revert | Check `paused_features`; show a clear error |

## Out of scope for v1

Leverage and shorting, lending, the caller leaderboard, X chatter, user accounts, a database, notifications.

## References

All in `src/docs-ref/`. Key files: `base_build-on-base_integrate-defi_list-tokenized-stocks.md`, `base_sdks_tokenized-stocks_overview.md`, `base_specifications_builder-codes_for-app-developers.md`, `base_sdks_migrated-products.md`, `miniapps_farcaster_xyz_llms-full_txt.txt`.
