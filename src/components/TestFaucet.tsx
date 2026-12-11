"use client";

import { useState } from "react";
import { encodeFunctionData, parseAbi } from "viem";
import { useAccount, useConfig, useSendTransaction, useSwitchChain } from "wagmi";
import { waitForTransactionReceipt } from "wagmi/actions";
import { CHAIN, TEST_MARKET, TESTNET } from "@/lib/net";

const abi = parseAbi(["function faucet()"]);

// Testnet only: mint 100 test USDC to the connected wallet.
export function TestFaucet() {
  const config = useConfig();
  const { address, chainId } = useAccount();
  const { switchChainAsync } = useSwitchChain();
  const { sendTransactionAsync } = useSendTransaction();
  const [label, setLabel] = useState<string | null>(null);

  if (!TESTNET || !address) return null;

  async function claim() {
    try {
      setLabel("Confirm in MetaMask…");
      if (chainId !== CHAIN.id) await switchChainAsync({ chainId: CHAIN.id });
      const hash = await sendTransactionAsync({ chainId: CHAIN.id, to: TEST_MARKET.usdc, data: encodeFunctionData({ abi, functionName: "faucet" }) });
      setLabel("Waiting…");
      const receipt = await waitForTransactionReceipt(config, { hash });
      setLabel(receipt.status === "success" ? "100 test USDC added" : "Failed, try again");
    } catch {
      setLabel("Failed. Need test ETH?");
    }
  }

  return (
    <button type="button" onClick={claim} className="mt-2.5 w-full rounded-xl bg-[#0000ff] px-3 py-2.5 text-[13px] font-semibold text-white">
      {label ?? "Get 100 test USDC"}
    </button>
  );
}
