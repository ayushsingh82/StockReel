// Public deployment settings. Nothing secret belongs here.

// The buy flow runs on our Base Sepolia test market unless
// NEXT_PUBLIC_TESTNET=0 switches it to Base mainnet.
export const TESTNET = process.env.NEXT_PUBLIC_TESTNET !== "0";

export const APP_URL =
  process.env.NEXT_PUBLIC_APP_URL ??
  (process.env.NODE_ENV === "production" ? "https://stock-reel.vercel.app" : "http://localhost:3000");

// contracts/src/TestMarket.sol on Base Sepolia. `stocks` is keyed by mainnet
// symbol. contracts/script/deploy.py rewrites this object (keep it valid JSON).
export const TEST_MARKET: {
  usdc: `0x${string}`;
  swap: `0x${string}`;
  stocks: Record<string, { mainnet: string; token: `0x${string}` }>;
} = {
  "usdc": "0x72fbB9EAC9546efeDc9710F2F4bCBc1c340Bc99F",
  "swap": "0xed314E80514C53d52c61ac4e9724471344c4A2c6",
  "stocks": {
    "NVDAc": {
      "mainnet": "0xb20000000000000000000078ee7ce2fE4908108C",
      "token": "0xCc691e79D4D1f1b2B701bCAe00703c8F8CfF1B1A"
    },
    "TSLAc": {
      "mainnet": "0xb2000000000000000000001e800a7f5189430cD0",
      "token": "0xd1C85fe5b579Eb03f43076BdA10F4674a8b95ECf"
    },
    "METAc": {
      "mainnet": "0xb2000000000000000000008bC8786B856E61707C",
      "token": "0x1461B4AA811576846593E81e5360B3c1A7e9a1Db"
    },
    "MSTRc": {
      "mainnet": "0xb2000000000000000000004884b426556b92883d",
      "token": "0xAf65f07dAeEbaD6EC9eaC248dd2EC3692fad69eb"
    },
    "GOOGLc": {
      "mainnet": "0xb2000000000000000000002D0BA3164cc74f58B7",
      "token": "0x3Ce00c43F87C80993bB98B08ECD95a4D6F3DD124"
    },
    "SNDKc": {
      "mainnet": "0xb200000000000000000000397293Cb8cda9a10c5",
      "token": "0xA090c48127B2865741C45E55Aa415235AFBbf5d5"
    },
    "BEc": {
      "mainnet": "0xb20000000000000000000016f9dfe862feBA122b",
      "token": "0x7d9bf1FEBa59C4FBb8Ac32334518fCE535217a79"
    },
    "HOODc": {
      "mainnet": "0xb2000000000000000000006F944897540579D3f2",
      "token": "0xE7f80132a6FeD4dbE9d1d29Dc96542aB296b2647"
    },
    "SPCXc": {
      "mainnet": "0xb2000000000000000000007b9fcbd005511aCBd5",
      "token": "0x8980dA4Cac1DEd8e7340Ee116cFe67C7182bD763"
    }
  }
};
