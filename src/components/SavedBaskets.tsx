"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { basketParam } from "@/lib/basket";
import { readSaved, writeSaved, type SavedBasket } from "@/lib/saved";

export function SavedBaskets() {
  const [list, setList] = useState<SavedBasket[] | null>(null);

  useEffect(() => {
    // Storage only exists in the browser, so read it after mount.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setList(readSaved());
  }, []);

  if (!list) return null;
  if (list.length === 0) {
    return (
      <p className="rounded-3xl border border-dashed border-[#c9d1f0] p-8 text-center text-sm text-[#55544f]">
        Nothing saved yet. Build a basket on the <Link href="/desk" className="font-semibold text-[#0000ff] underline">Dashboard</Link> and press Save basket.
      </p>
    );
  }
  return (
    <ul className="grid gap-3 sm:grid-cols-2">
      {list.map((b) => (
        <li key={b.at} className="rounded-3xl bg-white p-4 ring-1 ring-[#e3e7f5]">
          <p className="font-display text-xl font-bold">${b.legs.reduce((s, l) => s + l.usd, 0).toFixed(2)}</p>
          <p className="text-xs text-[#8e8d88]">{new Date(b.at).toLocaleString()}</p>
          <p className="mt-2 text-sm">{b.legs.map((l) => `${l.ticker} $${l.usd.toFixed(2)}`).join(" · ")}</p>
          <div className="mt-3 flex items-center gap-3 text-sm font-semibold">
            <Link href={`/basket?t=${basketParam(b.legs)}`} className="rounded-full bg-[#0000ff] px-4 py-2 text-white">Open and buy</Link>
            <button
              type="button"
              onClick={() => {
                const next = list.filter((x) => x.at !== b.at);
                writeSaved(next);
                setList(next);
              }}
              className="text-[#8e8d88] underline"
            >
              Delete
            </button>
          </div>
        </li>
      ))}
    </ul>
  );
}
