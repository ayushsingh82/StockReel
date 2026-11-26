# Build Plan: Stock Reels

Today: Nov 23, 2026. Deadline: **Dec 5, 2026 (UTC)**. That leaves about 12 days. The plan is to get one real, recordable buy working early, then make it good.

## Goal

A Farcaster mini app that shows a swipe feed of trending tokenized stocks, with a real one-tap **Buy $1** on Base, a Builder Code on every trade, and a recorded demo posted on X tagging @buildonbase.

## Must-have vs nice-to-have

| Must-have | Nice-to-have |
|---|---|
| Feed of cards from the real token list | X (Twitter) chatter as a second source |
| Trending ranking from Farcaster casts | Position / portfolio screen |
| Real $1 buy on Base with Builder Code | Share-to-cast after buying |
| Works inside a Farcaster client | Caller leaderboard (idea 5) |
| Eligibility / non-US warning | Leverage (ideas 3-4), only if Morpho supports it |
| Demo video + submission form | |

## Phase 0: Risk checks (Nov 23-24)

Do these first, because they can change the whole design.

- [x] **Find the buy route.** Done: USDC pairs on Aerodrome/Uniswap, quoted and built through the Velora API (see `phase0-findings.md`). Still to do: confirm with a tiny real swap from a funded test wallet.
- [~] **Confirm wallet flow in a Farcaster client.** Docs and simulation checked (see `phase0-findings.md` part 3); real-client test still to do. Check `sdk.wallet.getEthereumProvider()` and `wallet_sendCalls` batching (approve + swap in one confirmation) work on Base.
- [x] **Pick the chatter source.** Done: Neynar (needs a real key; docs key is 6 req/min). Farcaster stock chatter is thin, so market activity must drive the ranking. See `phase0-findings.md` part 2.
- [x] **Decide the price source.** Done: GeckoTerminal DEX price for cards, Velora quote for the buy, Chainlink / `nav_price` as reference only.
- [ ] **Register on Base Dashboard** to get a Builder Code.
- [ ] **Join a partner support group** (Meme track launchpads) and ask what is expected.

Decision gate at end of Nov 24: if no usable buy route exists, fall back to a "swap form pre-filled" using the Farcaster `swapToken` action so the demo still works.

## Phase 1: Skeleton (Nov 24-26)

- [x] Read `node_modules/next/dist/docs/` for the parts we use (App Router, route handlers, metadata).
- [x] Install `@farcaster/miniapp-sdk`, `wagmi`, `viem`, `ox`, `@tanstack/react-query`.
- [x] Mini app shell: call `sdk.actions.ready()`, full-screen layout, mobile-first.
- [x] `/.well-known/farcaster.json` manifest and `fc:miniapp` embed meta tag.
- [x] `GET /api/stocks`: fetch and cache the Coinbase token list (415 tokens at the time of writing), keyed by contract address.
- [x] Static card UI with fake data and swipe navigation (snap scrolling).

## Phase 2: Real data (Nov 26-29)

- [~] `GET /api/trending` (market-activity ranking live; Farcaster boost code written, untested until `NEYNAR_API_KEY` is in `.env.local`): rank by market activity (24h change, volume, liquidity from GeckoTerminal) and boost tickers with recent Farcaster casts (`$NVDA`, plain tickers, company names). Return the top N mapped to token addresses.
- [x] Price on each card (GeckoTerminal DEX price done, freshness shown as market open/closed; Chainlink reference added for the 10 feed tickers, with age and a DEX-gap warning): Chainlink read where available, otherwise the fallback chosen in Phase 0. Show "last updated" and mark prices as stale when the feed is old or the market is closed.
- [x] Mini chart per card: 24 hourly closes from GeckoTerminal, loaded per card as it nears the screen (`/api/sparkline`), cached 15 min. Can be slow to appear right after a cold start because of GeckoTerminal rate limits; retries up to 4 times.
- [~] Show the source cast on each card (code written; needs the key to test).
- [x] Cache and rate-limit server-side (Next shared cache via `use cache`, 5 min refresh, 3 concurrent calls, one retry on 429; empty results are never cached).

## Phase 3: One-tap buy (Nov 29-Dec 1)

- [x] Connect through the Farcaster wallet provider with wagmi (code written, not yet run against a real wallet).
- [x] Quote step: `/api/quote` (Velora `/prices`, $5 cap, catalog-only tokens, 1% slippage bound) and a Buy button that shows the live quote. Still to do: build and send the swap (`/transactions/8453`).
- [x] Batch approve + swap with `wallet_sendCalls` where supported.
- [x] Append the Builder Code as `dataSuffix` on every write call.
- [x] States: confirm, pending, success (with Basescan link), and clear errors.
- [x] Eligibility notice before the first buy. Cap each buy at $1 (or a small max).
- [ ] Do a real buy on Base mainnet with a small balance.

## Phase 4: Polish (Dec 1-3)

- [ ] Haptics on swipe and buy, loading and empty states, splash screen handled.
- [ ] Share button (`composeCast`) after a buy.
- [ ] Fix mobile layout and slow loads. Pre-warm the cache before recording.
- [ ] Optional: portfolio view using `balanceOfUI` (applies the multiplier).

## Phase 5: Ship (Dec 3-5)

- [x] Icon (`public/icon.png`, 1024x1024) and cast preview (`public/embed.png`, 3:2) added.
- [ ] Deploy to Vercel (check bot protection is off, or Farcaster cannot fetch the manifest).
- [ ] Sign and publish the manifest with the Farcaster account association.
- [ ] Record the demo (see `README.md`): one real unedited buy, under 90 seconds.
- [ ] Post on X with the video, tagging @buildonbase.
- [ ] Fill in the Submission Form for the Meme and Community track. **Aim to submit by Dec 4**, leaving a day of slack.

## Cut list (what to drop first if time runs short)

1. Position/portfolio screen
2. Share-to-cast
3. Sparklines (show price only)
4. X chatter (Farcaster only)
5. Per-card source cast (show ticker + score only)

Never cut: the real buy, the Builder Code, the eligibility notice, the demo video.

## Later (after the hackathon deadline or if ahead)

- Caller leaderboard (idea 5, Agentic track). Needs trade history per caller, which the API does not provide.
- One-tap leverage (ideas 3-4). Blocked until we confirm Morpho on Base accepts tokenized stocks as collateral.
- Improve the idea itself. The product angle will be revisited.
