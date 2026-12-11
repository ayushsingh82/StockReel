<div align="center">

<img src="src/app/icon.svg" alt="Stock Reels logo" width="96" height="96" />

# Stock Reels

**Your feed is your basket.**

Scroll Farcaster and X. Every stock people mention fills a basket of tokenized stocks on Base.
Copy any account's basket, buy it in one confirmation, and share yours.

![Next.js](https://img.shields.io/badge/Next.js-16-black?logo=nextdotjs)
![React](https://img.shields.io/badge/React-19-149eca?logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178c6?logo=typescript&logoColor=white)
![Base](https://img.shields.io/badge/Base-mainnet-0000ff)
![Farcaster Mini App](https://img.shields.io/badge/Farcaster-Mini%20App-8a63d2)

</div>

> **Status:** hackathon build for **[Base Stocks Maxxing](https://www.base.org/stocksmaxxing)** (Meme and Community Economies track, with [Feel.cash](https://feel.cash) as the launch partner). Submission deadline **Dec 12, 2026, 11:59 PM UTC**. See [What is tested](#what-is-tested) before relying on anything here.

## What it does

People talk about stocks all day on Farcaster and X, but acting on that chatter means leaving the feed, opening a brokerage and waiting for market hours. Stock Reels closes that gap on Base, 24/7:

| Surface | Route | What you get |
|---|---|---|
| **Desk** | `/desk` | Farcaster and X posts side by side. Every `$TICKER` shows a live price and 24h move. Stocks you read fill a basket on the right. |
| **Copy basket** | `/desk` | One tap rebuilds your basket from the stocks an account posted about in the last 7 days, weighted by mentions. |
| **Basket buy** | `/desk`, `/basket` | One wallet prompt: USDC approvals and every swap batched into one request. |
| **Shared baskets** | `/basket?t=NVDA:5,TSLA:3` | A link that opens as a Farcaster mini app with the basket pre-filled, with a generated preview image. |
| **Reels** | `/feed` | The original full-screen swipe feed of trending tokenized stocks, with a one-tap buy. |
| **Community coins** | `/feed` | Up to three [Feel.cash](https://feel.cash) coins paired with the stock on the card, with holder counts and a link to each. |
| **Website** | `/` | The project landing page. |

## Feel.cash integration

[Feel.cash](https://feel.cash) is a launchpad where anyone can launch a coin paired with a tokenized stock ([how pairing works](https://docs.feel.cash/launch/stock-pairings.md)). Stock Reels puts those coins next to the stock they are paired with, so a stock's community shows up in the feed.

| What we use | How |
|---|---|
| [Public API v1](https://docs.feel.cash/developers-and-integrators/api.md) | `GET https://api.feel.cash/v1/launches?chain=base`, no API key |
| Pair address (`market.numeraireAddress`) | Matches each coin to a tokenized stock by contract address, never by ticker |
| `officialFeelLaunch` | Only official Feel launches are shown |
| Holder count | Coins with fewer than 10 holders are hidden |
| Coin page URL | Opens on feel.cash, through the Farcaster client when inside a mini app |

- The server reads the newest 3,000 Base launches (30 requests) and caches the result for 15 minutes. A cold start can take about 45 seconds.
- The block is hidden when a stock has no qualifying coin.
- Stock Reels does not launch, trade or endorse these coins. They are user-made and are not shares.

### Design principles

- **Non-custodial.** Baskets are bought from your own wallet. Every buy needs your confirmation.
- **Exact approvals.** We approve exactly what a basket spends, never an unlimited allowance. A safety cap applies to every buy.
- **Honest data.** DEX prices with a Chainlink reference and its age where a feed exists. Market closed? The UI says so.
- **Read-only social.** Public posts only. Nothing is posted for you and no login is stored.
- **Attributed.** Swaps carry a Base Builder Code (ERC-8021).
- **Clear labelling.** `/desk` shows sample posts, clearly marked, when no social API keys are set.

## How it works

```
 Farcaster (Neynar)  ┐
                     ├─►  /api/desk  ──►  posts + $TICKER matches ─┐
 X API v2            ┘                                             │
                                                                   ▼
 Feel.cash public API ──► /api/feel ──► paired community coins on /feed cards

 Coinbase Tokenized Stocks API ─► token list ─┐            Desk UI (basket weights
 GeckoTerminal DEX markets ─────► prices ─────┼─► quotes ──► from posts you read)
 Chainlink / Coinbase NAV ──────► reference ──┘                    │
                                                                   ▼
                                       /api/swap (Velora) ─► approve + swaps ─► wallet_sendCalls
                                                                   │
                                                          Builder Code suffix on every swap
```

1. `/api/desk` pulls posts, extracts `$TICKER` cashtags and keeps only tickers that map to a buyable token.
2. Quotes come from DEX markets, ranked by activity, with liquidity and volume filters.
3. Posts you scroll past add weight to their tickers. `allocate()` turns weights into dollar legs (minimum $0.50 per stock, up to 6 stocks, cents add up exactly).
4. `/api/swap` builds fresh Velora calldata per leg. The client sends one `wallet_sendCalls` batch (approvals first, then swaps) and falls back to one transaction at a time for wallets without batching. Calls run in order and are not atomic.

## Tech stack

- **App:** Next.js 16 (App Router, Cache Components), React 19, TypeScript, Tailwind CSS 4
- **Wallet and chain:** `@farcaster/miniapp-sdk`, `wagmi` v2, `viem`, `ox` (ERC-8021 attribution), Base mainnet
- **Data:** Coinbase Tokenized Stocks API, GeckoTerminal, Chainlink, Neynar (Farcaster), X API v2, Feel.cash public API
- **Execution:** Velora (ParaSwap) aggregator

## Getting started

```bash
npm install
cp .env.example .env.local   # then fill in the keys you have
npm run dev
```

Open <http://localhost:3000>. The Desk works without keys (it shows labelled sample posts). Mini app testing needs a public HTTPS URL, such as a tunnel or a Vercel preview, and a signed `/.well-known/farcaster.json`.

> `AGENTS.md` (generated by Next.js) says this Next.js version has breaking changes. Read `node_modules/next/dist/docs/` before changing app code.

### Environment variables

| Variable | Required | Purpose |
|---|---|---|
| `NEXT_PUBLIC_APP_URL` | for deploys | Public origin, used for mini app embeds, share links and previews |
| `NEYNAR_API_KEY` | for live Farcaster posts | Cast search, feeds, username lookup (server-side only) |
| `X_BEARER_TOKEN` | for live X posts | X API v2 read access (a paid X plan is needed; server-side only) |
| `NEXT_PUBLIC_BUILDER_CODE` | optional | Base Builder Code appended to every swap |
| `NEXT_PUBLIC_MAX_BUY_USD` | optional | Safety cap per buy and per basket (default 25) |
| `FARCASTER_ACCOUNT_ASSOCIATION` | for the mini app | Signed manifest account association |

### Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Start the dev server |
| `npm run build` | Production build |
| `npm run start` | Serve the production build |
| `npm run lint` | ESLint |

## Project layout

| Path | What it is |
|---|---|
| `src/app/page.tsx` | Landing page (`/`) |
| `src/app/desk/` | The Desk (`/desk`) |
| `src/app/basket/` | Shared basket page (`/basket`) |
| `src/app/feed/` | Swipe feed (`/feed`) |
| `src/app/api/` | `desk`, `caller`, `og`, `quote`, `swap`, `stocks`, `trending`, `sparkline`, `feel` |
| `src/components/landing/` | Landing page sections |
| `src/components/` | `Desk`, `BasketBuy`, `BuyButton`, `Feed`, `FeelCoins`, `Logo`, `Brands`, `ShareButtons` and more |
| `src/lib/` | `social` (Farcaster and X), `quotes`, `basket`, `market`, `stocks`, `velora`, `chainlink`, `attribution`, `feel` |
| `plan.md`, `architecture.md`, `phase0-findings.md`, `STATUS.md` | Build plan, design and risks, research, and current status |
| `src/docs-ref/` | Pulled copies of the Farcaster and Base docs we rely on (reference only) |

## What is tested

Honest status, so nobody is surprised:

- **Checked:** type check, lint and production build pass. The landing page, Desk (with sample posts) and `/basket` render at desktop width, and the Desk at a 500px width. On a local build the feed showed a real Farcaster cast and Feel.cash coins from the live API.
- **Not yet tested:** live X calls, Copy basket with real accounts, a real basket buy with a funded wallet, behaviour inside a Farcaster client, and a phone-width pass on the landing page.
- **Earlier checks:** a $1 USDC to stock swap was simulated on Base during research. See `phase0-findings.md`.

See `STATUS.md` for the full list.

## Important constraints

- Coinbase tokenized stocks are only available to persons in eligible jurisdictions **outside the U.S.** The app shows this and asks you to confirm before every buy.
- The Tokenized Stocks API is read-only reference data. Buys go through an onchain swap route (Velora), not a trading endpoint.
- Tokens are identified by **contract address**, never by ticker. One token is not always one share (the multiplier changes on dividends and splits).
- Chainlink prices hold their last value when the US market is closed, so the UI shows how fresh a price is.
- Base retired MiniKit; we target the **Farcaster Mini App** spec.

## Disclaimer

Stock Reels is an experimental project. It is not financial, investment, legal or tax advice, and not an offer or solicitation to buy any security. Prices can move fast, thin markets can have wide spreads, and you can lose what you put in. Use at your own risk, and only where it is legal for you.

The Farcaster and X marks name integrations only and do not imply endorsement.
