"use client";

import { useEffect, useRef } from "react";
import { FARCASTER_PURPLE, FarcasterMark, XMark } from "@/components/Brands";

// A small hand-drawn style curved arrow with a label, hung under a logo.
function Note({ text, color, above = false }: { text: string; color: string; above?: boolean }) {
  return (
    <span aria-hidden className={`pointer-events-none absolute left-1/2 z-10 flex -translate-x-1/2 items-start ${above ? "bottom-full mb-0.5" : "top-full mt-0.5"} gap-1 whitespace-nowrap text-[11px] font-semibold leading-none tracking-normal md:text-[14px]`} style={{ color }}>
      <svg viewBox="0 0 28 22" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={`mt-px h-4 w-5 md:h-5 md:w-7 ${above ? "-scale-y-100" : ""}`}>
        <path d="M26 20 C 16 20, 6 16, 5 4" />
        <path d="M1 8 L5 3 L10 7" />
      </svg>
      <span className={above ? "" : "mt-2.5"}>{text}</span>
    </span>
  );
}

type Part = string | { brand: "farcaster" | "x"; note?: string } | { icon: string | null; label: string };

// One sentence whose letters turn from grey to black as you scroll through it.
export function Statement({ lines }: { lines: Part[][] }) {
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const chars = Array.from(el.querySelectorAll<HTMLElement>("[data-ch]"));
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const paint = (p: number) => {
      chars.forEach((c, i) => {
        c.style.color = i / chars.length < p ? "#17171a" : "#b9b8b3";
      });
    };
    if (reduce) return paint(1);
    let frame = 0;
    const update = () => {
      frame = 0;
      const r = el.getBoundingClientRect();
      const vh = window.innerHeight;
      const start = vh * 0.8;
      const end = vh * 0.3;
      paint(Math.min(1, Math.max(0, (start - r.top) / (start - end + r.height * 0.6))));
    };
    const on = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", on, { passive: true });
    window.addEventListener("resize", on);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", on);
      window.removeEventListener("resize", on);
    };
  }, []);

  return (
    <section ref={root} aria-label="What Stock Reels is" className="px-4 pb-16 pt-24 md:pb-[72px] md:pt-[140px]">
      <p className="mx-auto flex max-w-[980px] flex-col items-center gap-2.5 text-center text-[26px] font-medium leading-[1.25] tracking-[-0.9px] md:text-[52px] md:tracking-[-1.6px]">
        {lines.map((line, i) => (
          <span key={i} className={`flex flex-wrap items-center justify-center gap-x-2.5 md:gap-x-3.5 ${line.some((p) => typeof p !== "string" && "brand" in p && p.note) ? (line.some((p) => typeof p !== "string" && "brand" in p && p.brand === "farcaster") ? "pt-6 md:pt-9" : "pb-6 md:pb-9") : ""}`}>
            {line.map((part, j) =>
              typeof part === "string" ? (
                part.split(" ").map((word, k) => (
                  <span key={`${j}-${k}`} className="whitespace-nowrap">
                    {Array.from(word).map((ch, c) => (
                      <span key={c} data-ch style={{ color: "#b9b8b3" }}>
                        {ch}
                      </span>
                    ))}{" "}
                  </span>
                ))
              ) : "brand" in part ? (
                <span key={j} className="relative inline-flex">
                  {part.brand === "farcaster" ? (
                    <FarcasterMark className="inline-block h-[34px] w-[34px] drop-shadow-md md:h-[64px] md:w-[64px]" />
                  ) : (
                    <span className="inline-grid h-[34px] w-[34px] place-items-center rounded-[10px] bg-black text-white shadow-md md:h-[64px] md:w-[64px] md:rounded-2xl">
                      <XMark className="h-[18px] w-[18px] md:h-[34px] md:w-[34px]" />
                    </span>
                  )}
                  {part.note ? <Note text={part.note} above={part.brand === "farcaster"} color={part.brand === "farcaster" ? FARCASTER_PURPLE : "#8e8d88"} /> : null}
                </span>
              ) : part.icon ? (
                // eslint-disable-next-line @next/next/no-img-element -- token icon
                <img key={j} src={part.icon} alt="" aria-hidden className="inline-block h-[30px] w-[30px] rounded-xl object-cover shadow-md md:h-[58px] md:w-[58px] md:rounded-2xl" />
              ) : (
                <span key={j} aria-hidden className="inline-grid h-[30px] w-[30px] place-items-center rounded-xl bg-[#0000FF] text-xs font-bold text-white md:h-[58px] md:w-[58px] md:rounded-2xl md:text-xl">
                  {part.label}
                </span>
              ),
            )}
          </span>
        ))}
      </p>
    </section>
  );
}
