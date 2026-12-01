"use client";

import { sdk } from "@farcaster/miniapp-sdk";
import { FarcasterMark, XMark } from "@/components/Brands";

// Share to Farcaster, X and Telegram. Farcaster uses the mini app composer
// when inside a client and falls back to a web compose link.
const APP_URL = process.env.NEXT_PUBLIC_APP_URL ?? "";

export function ShareButtons({
  text,
  url = APP_URL,
  className = "",
  tone = "dark",
}: {
  text: string;
  url?: string;
  className?: string;
  tone?: "dark" | "light";
}) {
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

  const light = tone === "light";
  const base = light
    ? "flex flex-1 items-center justify-center gap-1.5 rounded-full border border-black/10 bg-white px-3 py-2 text-center text-sm font-semibold text-[#17171a] hover:bg-[#f5f4f0]"
    : "flex-1 border border-white/25 px-3 py-2 text-center font-pixel text-sm font-bold uppercase tracking-wider text-white hover:bg-white/10";
  return (
    <div className={`flex gap-2 ${className}`}>
      <button type="button" onClick={farcaster} className={base}>
        {light ? <FarcasterMark className="h-4 w-4" /> : null}Farcaster
      </button>
      <a
        href={`https://twitter.com/intent/tweet?text=${enc(text)}${url ? `&url=${enc(url)}` : ""}`}
        target="_blank"
        rel="noreferrer"
        className={base}
      >
        {light ? <XMark className="h-3.5 w-3.5" /> : null}X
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
