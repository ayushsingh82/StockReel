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

## Overview

**[Live app](https://stock-reel.vercel.app)** · **[Landing page walkthrough](https://cap.so/s/1gg3par7t4em990)** · **[Test contracts](#testnet-deployment)** · **[Feel.cash integration](#feelcash-integration)**

Stock ideas now start in the feed: someone posts a ticker, others pile in, and by the time you have opened a brokerage the moment has passed. Tokenized stocks trade on Base around the clock, but finding them, checking a price and buying more than one still takes several steps.

Stock Reels turns that feed into the interface. The posts you read build a basket, you check live prices beside them, and you buy the whole basket in one go.

```
  Read a post  ──►  $TICKER lands in your basket  ──►  confirm once  ──►  share the basket
```

| | |
|---|---|
| **See the signal** | Farcaster posts with every `$TICKER` priced inline, plus a Chainlink reference and its age where a feed exists |
| **Build without typing** | Reading fills the basket; **Copy basket** mirrors what one account has been posting about |
| **Meet the community** | [Feel.cash](https://feel.cash) coins paired with each stock, on its card and on the Community page |
| **Buy and pass it on** | One wallet request for the basket, then a link a friend can open and buy |

### Try it in a minute

1. Open the [live app](https://stock-reel.vercel.app) and go to the **Dashboard**.
2. Connect MetaMask from the sidebar and switch to Base Sepolia. You need a little [test ETH](https://docs.base.org/base-chain/network-information/network-faucets) for gas.
3. Open the wallet menu and press **Get 100 test USDC**.
4. Add stocks with **+**, then press **Buy basket**.
5. Visit **Community** to see the Feel.cash coins for each stock.

### What is real and what is a demo

| Part | Status |
|---|---|
| Stock prices, Farcaster posts, Feel.cash coins | Live data |
| Buying | **Base Sepolia test market** with our own test tokens, which have no value |
| X posts | Sample posts, labelled **Sample** |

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

## Testnet deployment

Buys currently run on **Base Sepolia** (chain ID 84532) against our own test market, [`contracts/src/TestMarket.sol`](contracts/src/TestMarket.sol). The test tokens are not Coinbase tokenized stocks and have no value. Prices on screen and Feel.cash coins are live mainnet data.

| Contract | Address on Base Sepolia |
|---|---|
| TestSwap (fixed-price market) | [`0xed314E80514C53d52c61ac4e9724471344c4A2c6`](https://sepolia.basescan.org/address/0xed314E80514C53d52c61ac4e9724471344c4A2c6) |
| TestUSDC `tUSDC` (6 decimals, public faucet) | [`0x72fbB9EAC9546efeDc9710F2F4bCBc1c340Bc99F`](https://sepolia.basescan.org/address/0x72fbB9EAC9546efeDc9710F2F4bCBc1c340Bc99F) |
| Test stock `tNVDA` | [`0xCc691e79D4D1f1b2B701bCAe00703c8F8CfF1B1A`](https://sepolia.basescan.org/address/0xCc691e79D4D1f1b2B701bCAe00703c8F8CfF1B1A) |
| Test stock `tTSLA` | [`0xd1C85fe5b579Eb03f43076BdA10F4674a8b95ECf`](https://sepolia.basescan.org/address/0xd1C85fe5b579Eb03f43076BdA10F4674a8b95ECf) |
| Test stock `tMETA` | [`0x1461B4AA811576846593E81e5360B3c1A7e9a1Db`](https://sepolia.basescan.org/address/0x1461B4AA811576846593E81e5360B3c1A7e9a1Db) |
| Test stock `tMSTR` | [`0xAf65f07dAeEbaD6EC9eaC248dd2EC3692fad69eb`](https://sepolia.basescan.org/address/0xAf65f07dAeEbaD6EC9eaC248dd2EC3692fad69eb) |
| Test stock `tGOOGL` | [`0x3Ce00c43F87C80993bB98B08ECD95a4D6F3DD124`](https://sepolia.basescan.org/address/0x3Ce00c43F87C80993bB98B08ECD95a4D6F3DD124) |
| Test stock `tSNDK` | [`0xA090c48127B2865741C45E55Aa415235AFBbf5d5`](https://sepolia.basescan.org/address/0xA090c48127B2865741C45E55Aa415235AFBbf5d5) |
| Test stock `tBE` | [`0x7d9bf1FEBa59C4FBb8Ac32334518fCE535217a79`](https://sepolia.basescan.org/address/0x7d9bf1FEBa59C4FBb8Ac32334518fCE535217a79) |
| Test stock `tHOOD` | [`0xE7f80132a6FeD4dbE9d1d29Dc96542aB296b2647`](https://sepolia.basescan.org/address/0xE7f80132a6FeD4dbE9d1d29Dc96542aB296b2647) |
| Test stock `tSPCX` | [`0x8980dA4Cac1DEd8e7340Ee116cFe67C7182bD763`](https://sepolia.basescan.org/address/0x8980dA4Cac1DEd8e7340Ee116cFe67C7182bD763) |

| Reference | Link |
|---|---|
| Deployer | [`0x250769d02cFcD93C430B1AAEe49E5dF4dE7e22fE`](https://sepolia.basescan.org/address/0x250769d02cFcD93C430B1AAEe49E5dF4dE7e22fE) |
| Example $1 test buy | [transaction](https://sepolia.basescan.org/tx/0x642d77c7eb972f7013b1b12fac6f1b77b08e1d81ea2b486aa95c4ce2c2494eea) |
| Explorer | <https://sepolia.basescan.org> |
| Test ETH faucets | [Base docs list](https://docs.base.org/base-chain/network-information/network-faucets) |

**Try it:** connect MetaMask, open the wallet menu, press **Get 100 test USDC**, then buy from the feed or the Dashboard. Addresses are read from [`src/lib/constant.ts`](src/lib/constant.ts); set `NEXT_PUBLIC_TESTNET=0` to buy on mainnet instead.

```bash
npm run test:contracts   # Foundry unit tests
npm run test:testnet     # checks the deployment and makes a $1 test buy (app running)
```

## Feel.cash integration

[Feel.cash](https://feel.cash) is a launchpad where anyone can launch a coin paired with a tokenized stock ([how pairing works](https://docs.feel.cash/launch/stock-pairings.md)). Stock Reels puts those coins next to the stock they are paired with, so a stock's community shows up in the feed.

| What we use | How |
|---|---|
| [Public API v1](https://docs.feel.cash/developers-and-integrators/api.md) | `GET https://api.feel.cash/v1/launches?chain=base`, no API key |
| Pair address (`market.numeraireAddress`) | Matches each coin to a tokenized stock by contract address, never by ticker |
| `officialFeelLaunch` | Only official Feel launches are shown |
| Holder count | Coins with fewer than 10 holders are hidden |
| Coin page URL | Opens on feel.cash, through the Farcaster client when inside a mini app |
| [Stock data API](https://api.feel.cash/v1/stocks/openapi.json) (`/v1/stocks/{ticker}`) | Share price, market session and issuers on each feed card |
| Coin balances on Base (`balanceOf`) | **Your communities** on `/community` shows the Feel coins your wallet holds |
| Basket contents | **My baskets** links each bought stock to its Feel community |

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
