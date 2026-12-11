// Which chain the buy flow runs on (see constant.ts).
import type { Chain } from "viem";
import { base, baseSepolia } from "viem/chains";
import { TEST_MARKET, TESTNET } from "@/lib/constant";

export { TEST_MARKET, TESTNET };
export const CHAIN: Chain = TESTNET ? baseSepolia : base;
export const EXPLORER = TESTNET ? "https://sepolia.basescan.org" : "https://basescan.org";
