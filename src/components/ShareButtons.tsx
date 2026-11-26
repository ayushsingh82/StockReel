"use client";

import { sdk } from "@farcaster/miniapp-sdk";

// Share to Farcaster, X and Telegram. Farcaster uses the mini app composer
// when inside a client and falls back to a web compose link.
const APP_URL = process.env.NEXT_PUBLIC_APP_URL ?? "";

export function ShareButtons({
  text,
  className = "",
}: {
  text: string;
  className?: string;
}) {
  const url = APP_URL;
  const enc = encodeURIComponent;

  async function farcaster() {
    try {
      await sdk.actions.composeCast({ text, embeds: url ? [url] : [] });
    } catch {
      window.open(
        `https://farcaster.xyz/~/compose?text=${enc(text)}${url ? `&embeds[]=${enc(url)}` : ""}`,
        "_blank",
      );
    }
  }

  const base =
    "flex-1 border border-white/25 px-3 py-2 text-center font-pixel text-sm font-bold uppercase tracking-wider text-white hover:bg-white/10";
  return (
    <div className={`flex gap-2 ${className}`}>
      <button type="button" onClick={farcaster} className={base}>
        Farcaster
      </button>
      <a
        href={`https://twitter.com/intent/tweet?text=${enc(text)}${url ? `&url=${enc(url)}` : ""}`}
        target="_blank"
        rel="noreferrer"
        className={base}
      >
        X
      </a>
      <a
        href={`https://t.me/share/url?url=${enc(url || "https://base.org")}&text=${enc(text)}`}
        target="_blank"
        rel="noreferrer"
        className={base}
      >
        Telegram
      </a>
    </div>
  );
}
