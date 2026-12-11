"use client";

import { useState } from "react";
import { erc20Abi, formatUnits } from "viem";
import { useAccount, useBalance, useConnect, useDisconnect, useReadContract } from "wagmi";
import { TestFaucet } from "@/components/TestFaucet";
import { CHAIN, EXPLORER, TESTNET } from "@/lib/net";
import { USDC } from "@/lib/velora";
import { pickConnector } from "@/lib/wagmi";

// Connect button; once connected, a menu to copy the address or disconnect. Inside Farcaster it uses the Farcaster
// wallet; in a normal browser, the wallet extension.
export function ConnectWallet({ className = "" }: { className?: string }) {
  const { address, connector } = useAccount();
  const { connectAsync, connectors, isPending } = useConnect();
  const { disconnect } = useDisconnect();
  const [error, setError] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  // Balances are only read while the card is open, and refresh after a faucet claim.
  const live = { enabled: open && !!address, refetchInterval: 4000 };
  const eth = useBalance({ address, chainId: CHAIN.id, query: live });
  const usdc = useReadContract({
    address: USDC.address,
    abi: erc20Abi,
    functionName: "balanceOf",
    args: address ? [address] : undefined,
    chainId: CHAIN.id,
    query: live,
  });

  async function copy() {
    try {
      await navigator.clipboard.writeText(address!);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      window.prompt("Copy your address", address);
    }
  }

  async function connect() {
    setError(null);
    try {
      await connectAsync({ connector: await pickConnector(connectors), chainId: CHAIN.id });
    } catch (e) {
      const m = e instanceof Error ? e.message : "";
      setError(/rejected|denied/i.test(m) ? "Cancelled in wallet" : "MetaMask not found");
    }
  }

  if (!address) {
    return (
      <button type="button" onClick={connect} disabled={isPending} className={`rounded-full px-4 py-2 text-sm font-semibold disabled:opacity-60 ${className}`}>
        {error ?? (isPending ? "Connecting…" : "Connect MetaMask")}
      </button>
    );
  }

  const amount = (v: bigint | undefined, decimals: number, places: number) =>
    v === undefined ? "…" : Number(formatUnits(v, decimals)).toFixed(places);
  const short = `${address.slice(0, 4)}…${address.slice(-4)}`;
  // Below this a transaction may not go through.
  const lowGas = eth.data !== undefined && eth.data.value < BigInt("50000000000000");
  const row = "flex w-full items-center gap-3 rounded-xl px-2.5 py-2 text-left text-[13px] font-medium hover:bg-[#f3f5ff]";

  return (
    <div className="relative flex flex-col" onKeyDown={(e) => e.key === "Escape" && setOpen(false)}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="flex items-center gap-2 rounded-xl bg-[#f5f4f0] px-2.5 py-2 text-sm font-semibold text-[#17171a] hover:bg-[#eceae4]"
      >
        <Glyph icon={connector?.icon} />
        <span className="flex-1 text-left font-mono text-xs">{short}</span>
        <Icon d="M6 9l6 6 6-6" className={`transition-transform ${open ? "rotate-180" : ""}`} />
      </button>
      {open ? (
        <>
          {/* A click anywhere else closes the card. */}
          <button type="button" aria-label="Close wallet" tabIndex={-1} onClick={() => setOpen(false)} className="fixed inset-0 z-40 cursor-default" />
          {/* Opens upward from the sidebar, downward on small screens. */}
          <div className="absolute right-0 top-full z-50 mt-2 w-72 rounded-2xl bg-white p-1.5 text-left text-[#17171a] shadow-[0_18px_50px_rgba(0,10,80,0.22)] ring-1 ring-[#e3e7f5] lg:bottom-full lg:left-0 lg:right-0 lg:top-auto lg:mb-2 lg:mt-0 lg:w-auto">
            <div className="px-2.5 pb-2.5 pt-2">
              <p className="text-[11px] text-[#8e8d88]">{connector?.name ?? "Wallet"} on {CHAIN.name}</p>
              <p className="mt-0.5 font-mono text-xs font-semibold">{`${address.slice(0, 8)}…${address.slice(-6)}`}</p>
              <dl className="mt-2.5 grid grid-cols-2 gap-2">
                <div className={`rounded-xl bg-[#f5f4f0] px-2.5 py-2 ${lowGas ? "ring-1 ring-amber-400" : ""}`}>
                  <dt className="text-[11px] text-[#8e8d88]">{TESTNET ? "Sepolia ETH" : "ETH"}</dt>
                  <dd className="font-mono text-sm font-semibold">{amount(eth.data?.value, 18, 4)}</dd>
                </div>
                <div className="rounded-xl bg-[#f5f4f0] px-2.5 py-2">
                  <dt className="text-[11px] text-[#8e8d88]">{TESTNET ? "Test USDC" : "USDC"}</dt>
                  <dd className="font-mono text-sm font-semibold">{amount(usdc.data, USDC.decimals, 2)}</dd>
                </div>
              </dl>
              {lowGas ? <p className="mt-2 text-[11px] leading-snug text-amber-700">Low on ETH. Every transaction needs a little for fees.</p> : null}
              <TestFaucet />
            </div>
            <div className="border-t border-[#e3e7f5] pt-1">
              <button type="button" onClick={copy} className={row}>
                <Icon d="M9 9h11v11H9zM5 15H4V4h11v1" />
                {copied ? "Copied" : "Copy address"}
              </button>
              {TESTNET ? (
                <a href="https://docs.base.org/base-chain/network-information/network-faucets" target="_blank" rel="noreferrer" className={row}>
                  <Icon d={DROP} />
                  Get Sepolia ETH
                </a>
              ) : null}
              <a href={`${EXPLORER}/address/${address}`} target="_blank" rel="noreferrer" className={row}>
                <Icon d="M7 17L17 7M8 7h9v9" />
                View on explorer
              </a>
              <button type="button" onClick={() => { setOpen(false); disconnect(); }} className={`${row} text-rose-600`}>
                <Icon d="M9 21H5V3h4M16 17l5-5-5-5M21 12H9" />
                Disconnect
              </button>
            </div>
          </div>
        </>
      ) : null}
    </div>
  );
}

const DROP = "M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z";

function Icon({ d, className = "" }: { d: string; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={`h-3.5 w-3.5 shrink-0 ${className}`} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d={d} />
    </svg>
  );
}

// The wallet's own icon (MetaMask announces one), or a plain wallet outline.
function Glyph({ icon }: { icon?: string }) {
  if (icon) return <span aria-hidden className="h-6 w-6 shrink-0 rounded-md bg-contain bg-center bg-no-repeat" style={{ backgroundImage: `url("${icon.trim()}")` }} />;
  return (
    <span className="grid h-6 w-6 shrink-0 place-items-center rounded-md bg-white">
      <Icon d="M3 7h15a3 3 0 0 1 3 3v8H3zM3 7V6a2 2 0 0 1 2-2h11v3M16 13h2" />
    </span>
  );
}
