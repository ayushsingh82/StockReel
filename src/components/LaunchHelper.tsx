"use client";

import { useRef, useState } from "react";

// Prepares a stock-paired coin's details. Feel's launch APIs only pair with
// WETH, so the launch itself is finished on Feel.cash: nothing is sent from here.
const field = "w-full rounded-2xl bg-[#f3f5ff] px-4 py-3 text-sm outline-none ring-1 ring-transparent focus:ring-[#0000ff]";
const label = "flex flex-col gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#8e8d88]";

export function LaunchHelper({ stocks }: { stocks: string[] }) {
  const [stock, setStock] = useState(stocks.includes("NVDAc") ? "NVDAc" : stocks[0]);
  const [name, setName] = useState("");
  const [ticker, setTicker] = useState("");
  const [about, setAbout] = useState("");
  const [status, setStatus] = useState("");
  const dialog = useRef<HTMLDialogElement>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const details = `Name: ${name.trim()}\nTicker: ${ticker}\nPair with: ${stock} (Base)\nDescription: ${about.trim()}`;
    // Open first: browsers block a tab opened after an await.
    window.open("https://feel.cash/launchpad", "_blank", "noopener,noreferrer");
    try {
      await navigator.clipboard.writeText(details);
      setStatus("Details copied. Paste them into Feel's launch form and choose the same stock.");
    } catch {
      setStatus("Could not copy. Type the same details into Feel's launch form.");
    }
  }

  return (
    <>
    <button type="button" onClick={() => dialog.current?.showModal()} className="rounded-full bg-white px-5 py-2.5 text-[#0000ff]">
      Start a stock coin
    </button>
    {/* A click on the backdrop lands on the dialog itself. */}
    <dialog
      ref={dialog}
      aria-labelledby="launch-title"
      onClick={(e) => e.target === e.currentTarget && e.currentTarget.close()}
      className="m-auto w-[min(640px,calc(100%-2rem))] rounded-3xl bg-white p-0 text-left font-normal text-[#17171a] backdrop:bg-[#05082e]/60"
    >
    <div className="p-5 sm:p-6">
      <button type="button" onClick={() => dialog.current?.close()} aria-label="Close" className="float-right grid h-8 w-8 place-items-center rounded-full bg-[#f3f5ff] text-lg text-[#55544f]">
        ×
      </button>
      <h2 id="launch-title" className="flex items-center gap-2 font-display text-2xl font-bold tracking-tight">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/partners/feel.png" alt="" className="h-7 w-7 rounded-lg" />
        Start a stock community
      </h2>
      <p className="mt-1 text-sm text-[#55544f]">Set up your coin here, then finish the launch on Feel.cash.</p>
      <form onSubmit={submit} className="mt-4 grid gap-3 sm:grid-cols-3">
        <label className={label}>
          Paired stock
          <select value={stock} onChange={(e) => setStock(e.target.value)} className={field}>
            {stocks.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </label>
        <label className={label}>
          Coin name
          <input required maxLength={32} value={name} onChange={(e) => setName(e.target.value)} placeholder="Chip Believers" className={field} />
        </label>
        <label className={label}>
          Ticker
          <input required maxLength={10} value={ticker} onChange={(e) => setTicker(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ""))} placeholder="CHIPS" className={field} />
        </label>
        <label className={`${label} sm:col-span-3`}>
          Description
          <textarea required maxLength={200} rows={3} value={about} onChange={(e) => setAbout(e.target.value)} placeholder="What is this community about?" className={`${field} normal-case`} />
        </label>
        <div className="flex flex-wrap items-center gap-3 sm:col-span-3">
          <button type="submit" className="rounded-full bg-[#0000ff] px-6 py-3 text-sm font-semibold text-white">
            Copy details and continue on Feel ↗
          </button>
          <p role="status" className="text-sm text-[#55544f]">{status}</p>
        </div>
      </form>
      <p className="mt-3 text-xs text-[#8e8d88]">A launch on Feel is a real onchain token, not testnet and not a share. Stock Reels sends nothing and charges nothing.</p>
    </div>
    </dialog>
    </>
  );
}
