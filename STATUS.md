# Stock Reels: status

Last updated: Nov 29, 2026. Deadline: **Dec 5, 2026 (UTC)**. Aim to submit by Dec 4.

Legend: done = built and checked as far as noted. Anything marked **untested** has not been run end to end.

## Done

**Landing redesign (Dec 1)**
- New `/` in the style of a sky-gradient glass fintech landing (reference: a public MIT-licensed repo, cloned for reading only; no code, images or branding copied): floating pill nav, Base-blue sky hero with glass token coins and a drifting tile carousel, scroll-coloured statement, bento "Why it holds", four-step walkthrough, "Under the hood" cards, FAQ, gradient finale and footer.
- Logo: fixed "Signal Eyes" mark (dark reel face with two eyes and a mouth of three rising bars, on the blue tile) in `src/components/Logo.tsx`, `src/app/icon.svg` and `public/icon.png`. Official Farcaster and X marks in `src/components/Brands.tsx`, used on the landing and the Desk.
- Code: `src/components/landing/*` and `src/app/page.tsx`; old landing is in git history. Pure CSS and small client components, no new dependencies.
- Checked: type check, lint, desktop screenshots of every section. Not checked: phone width (headless Chrome minimum ~500px).

**Desk (Nov 29): "Your feed is your basket"**
- `/desk`: Farcaster (Neynar) and X (API v2) posts on the left; basket and prices on the right (bottom sheet on phones).
- `$TICKER` chips with live price; the basket fills from posts you read; **Copy basket** rebuilds it from one account's last 7 days.
- One-confirmation basket buy (approvals + swaps batched), Builder Code on every swap.
- Shareable `/basket?t=NVDA:5,TSLA:3` mini-app links with a generated preview image (`/api/og`).
- `/desk?demo=1` shows clearly labelled sample posts (design review, thin-chatter demos).
- Checked: type check, lint, build, screenshots at desktop width. **Untested**: real Neynar and X calls (no keys), a real basket buy, Copy basket with real data, phone-width layout (headless Chrome has a ~500px minimum).
- Not built: "since they posted" receipts, X login (X is handles + cashtag search only).

**Research (Phase 0)** (details in `phase0-findings.md`)
- Buy route found: USDC pairs on Aerodrome and others, quoted and built through the Velora API. Simulated on Base: a $1 swap works, and the Builder Code suffix does not change the result.
- Price source chosen: GeckoTerminal DEX prices, with Velora for the exact buy quote and Chainlink / Coinbase NAV as reference.
- Cast source chosen: Neynar. Free plan is enough (10M credits/mo, cast search 120 req/min).
- Finding: Farcaster stock chatter is thin (only $NVDA had casts in the last day), so ranking is driven by market activity and casts are a boost.
- Farcaster wallet docs checked: batching (`wallet_sendCalls`) is supported, runs in order (not atomic), no gas sponsorship.

**App (Next.js 16, TypeScript, Tailwind)**
- Full-screen swipe feed: icon, ticker, price, 24h change, volume, liquidity, market open/closed label.
- Ranking by market activity from live DEX data (25 cards after liquidity and volume filters).
- 24h sparkline on each card, loaded per card as it nears the screen.
- Chainlink reference price (10 tickers) and Coinbase NAV, each with its age, and a warning if the DEX price is more than 3% away.
- Server caching with Next's shared cache, so GeckoTerminal's rate limit is respected.
- `/api/stocks`, `/api/trending`, `/api/quote`, `/api/swap`, `/api/sparkline`.
- Buy flow written: live quote (with share count), eligibility checkbox, wallet connect, switch to Base, balance check, approve + swap in one confirmation (with a two-transaction fallback), Basescan link, Builder Code appended to the swap. $5 hard cap per buy.
- "Not available to buy" state when there is no route.
- Project website (`/`): hero, how it works, features, hackathon details, FAQ and disclaimer. The mini app now lives at `/feed` (manifest and embed point there).
- Haptics on buy and error, and a Share on Farcaster button after a buy (untested in a client).
- Farcaster mini app setup: manifest, `fc:miniapp` embed tag, splash handling, `icon.png` (1024x1024) and `embed.png` (3:2), `requiredChains` for Base.
- wagmi pinned to v2 so it matches the Farcaster wallet connector.
- Farcaster cast boost and the source-cast box on each card: code written, **untested** (see below).

**Docs**
- `README.md` (idea), `plan.md` (day-by-day plan), `architecture.md` (design and risks), `phase0-findings.md` (research), `src/docs-ref/` (pulled Farcaster and Base docs).

## Left

**Needs you**
- [ ] Put the Neynar key in `stock-reels/.env.local` as `NEYNAR_API_KEY=...`. (When I last checked, there was no `.env.local` file in that folder.)
- [ ] Register on the Base Dashboard and set `NEXT_PUBLIC_BUILDER_CODE` in `.env.local`.
- [ ] Put a few dollars of USDC on Base in a test wallet for a real $1 buy.
- [ ] Ask a Meme-track partner support group what they expect from a submission.
- [ ] Create or choose the Vercel project and the public domain.
- [ ] Sign the manifest with your Farcaster account (`FARCASTER_ACCOUNT_ASSOCIATION`).
- [ ] Record the demo, post on X tagging @buildonbase, and fill in the Submission Form.

**Needs the above, then me**
- [ ] Test the cast boost with the real key (rankings, the cast box, the "likes" and "casts today" labels).
- [ ] One real $1 buy in a desktop browser, then inside a real Farcaster client.
- [ ] Confirm the batch status and the Builder Code show up correctly after a real buy.
- [ ] Set `NEXT_PUBLIC_APP_URL` to the deployed domain, deploy, and turn off Vercel bot protection.

**Build and polish (no keys needed)**
- [ ] Look at the feed in a browser and on a phone-sized screen (the UI has never been viewed).
- [ ] Haptics on swipe (buy and error haptics are done).
- [ ] Optional: portfolio view with `balanceOfUI`.
- [ ] Optional: hide Buy up front by checking the route for each card.

**Known risks and unverified items**
- GeckoTerminal's free limit: charts and the first load can be slow after a cold start. Warm the feed before recording the demo.
- Velora terms of use and rate limits at demo time. Fallback: the Farcaster `swapToken` action.
- Coverage of routes across all 415 tokens (only a sample of 12 was checked).
- Tokens are for eligible users outside the U.S. The app shows a notice, but the legal side is your call.
- The idea is a first draft. The "driven by Farcaster chatter" angle is weak because there is little chatter. Revisit before submitting.

## Not doing for now
- Leverage and shorting (ideas 3 and 4), blocked until Morpho on Base is confirmed to accept tokenized stocks as collateral.
- Caller leaderboard (idea 5).
- X (Twitter) chatter.
- No localhost server is running. I'll only start one when you ask.
