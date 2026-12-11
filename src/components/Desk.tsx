"use client";

import { sdk } from "@farcaster/miniapp-sdk";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { allocate } from "@/lib/basket";
import type { Post } from "@/lib/social";
import { AppNav } from "@/components/AppNav";
import { BasketBuy } from "@/components/BasketBuy";
import { readSaved, writeSaved } from "@/lib/saved";
import { ConnectWallet } from "@/components/ConnectWallet";
import { FarcasterMark, XMark } from "@/components/Brands";
import { Logo } from "@/components/Logo";
import { Mascot } from "@/components/landing/Mascot";

import type { Quote } from "@/lib/quotes";
type SourceStatus = "skipped" | { status: "ok" | "not_configured" | "error"; message?: string };
type DeskData = {
  demo?: boolean;
  posts: Post[];
  quotes: Record<string, Quote>;
  marketOpen: boolean;
  status: { farcaster: SourceStatus; x: SourceStatus };
};

const BAR = ["#5b6bff", "#34d399", "#f5b942", "#fb7185", "#38bdf8", "#c084fc"];
// Shown as one-tap "add" cards, in this order, when a quote exists.
const FEATURED = ["NVDA", "TSLA", "AAPL", "META", "MSTR", "AMZN"];
const MAX_TOTAL = Number(process.env.NEXT_PUBLIC_MAX_BUY_USD ?? 25);
const TOTALS = [5, 10, 25].filter((n) => n <= MAX_TOTAL);

const usd = (n: number) => (n >= 1000 ? `$${Math.round(n).toLocaleString("en-US")}` : `$${n.toFixed(n < 10 ? 3 : 2)}`);
const compact = (n: number) => new Intl.NumberFormat("en-US", { notation: "compact" }).format(n);

function ago(iso: string): string {
  const mins = Math.max(0, Math.round((Date.now() - Date.parse(iso)) / 60000));
  if (mins < 60) return `${mins}m`;
  const h = Math.round(mins / 60);
  return h < 48 ? `${h}h` : `${Math.round(h / 24)}d`;
}

// Small per-viewer conveniences only; the page works without storage.
function store(key: string, value?: string): string {
  try {
    if (value !== undefined) localStorage.setItem(key, value);
    return localStorage.getItem(key) ?? "";
  } catch {
    return value ?? "";
  }
}

export function Desk() {
  const [source, setSource] = useState<"all" | "farcaster" | "x">("all");
  const [mode, setMode] = useState<"cashtags" | "mine">("cashtags");
  const [username, setUsername] = useState("");
  const [fid, setFid] = useState<number | null>(null);
  const [handles, setHandles] = useState("");
  const [showConnect, setShowConnect] = useState(false);
  const [data, setData] = useState<DeskData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // The basket builds itself from the posts you scroll past.
  const [auto, setAuto] = useState(true);
  const [weights, setWeights] = useState<Record<string, number>>({});
  const [removed, setRemoved] = useState<Set<string>>(new Set());
  const [total, setTotal] = useState(TOTALS[0] ?? 5);
  const [sheet, setSheet] = useState(false);
  const seen = useRef<Set<string>>(new Set());

  useEffect(() => {
    // Read after mount so server and client render the same first frame.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setUsername(store("desk:username"));
    setHandles(store("desk:handles"));
    // Inside Farcaster we already know who you are.
    Promise.race([sdk.context, new Promise<undefined>((r) => setTimeout(r, 1500))])
      .then((ctx) => {
        const f = ctx?.user?.fid;
        if (f) setFid(f);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    const ac = new AbortController();
    const load = async (first: boolean) => {
      if (first) setLoading(true);
      try {
        const q = new URLSearchParams({ source, mode });
        if (new URLSearchParams(window.location.search).get("demo") === "1") q.set("demo", "1");
        if (fid) q.set("fid", String(fid));
        else if (username) q.set("username", username);
        if (handles) q.set("handles", handles);
        const res = await fetch(`/api/desk?${q}`, { signal: ac.signal });
        const json = await res.json();
        if (!res.ok) throw new Error(json.error ?? "Could not load the feed");
        setData(json as DeskData);
        setError(null);
      } catch (e) {
        if (ac.signal.aborted) return;
        setError(e instanceof Error ? e.message : "Could not load the feed");
      } finally {
        if (first && !ac.signal.aborted) setLoading(false);
      }
    };
    load(true);
    const t = setInterval(() => load(false), 60_000);
    return () => {
      ac.abort();
      clearInterval(t);
    };
  }, [source, mode, fid, username, handles]);

  const quotes = useMemo(() => data?.quotes ?? {}, [data]);
  const posts = useMemo(() => {
    const all = data?.posts ?? [];
    return mode === "mine" ? all.filter((p) => p.tickers.some((t) => quotes[t])) : all;
  }, [data, mode, quotes]);

  // Called by a post when it's been on screen long enough to count as read.
  const onRead = useCallback(
    (post: Post) => {
      if (!auto || seen.current.has(post.id)) return;
      seen.current.add(post.id);
      const ts = post.tickers.filter((t) => quotes[t]);
      if (ts.length === 0) return;
      setWeights((w) => {
        const next = { ...w };
        for (const t of ts) if (!removed.has(t)) next[t] = (next[t] ?? 0) + 1;
        return next;
      });
    },
    [auto, quotes, removed],
  );

  const pin = (t: string) => {
    setRemoved((r) => {
      const n = new Set(r);
      n.delete(t);
      return n;
    });
    setWeights((w) => ({ ...w, [t]: Math.max(w[t] ?? 0, 0) + 3 }));
    sdk.haptics.impactOccurred("light").catch(() => {});
  };
  const drop = (t: string) => {
    setRemoved((r) => new Set(r).add(t));
    setWeights((w) => {
      const n = { ...w };
      delete n[t];
      return n;
    });
  };

  // Replace the basket with the stocks one account posted about this week.
  const [mirrorMsg, setMirrorMsg] = useState<string | null>(null);
  const mirror = useCallback(async (p: Post) => {
    // Sample accounts don't exist, so copy the tickers in the post itself.
    if (p.id.startsWith("demo:")) {
      setRemoved(new Set());
      setWeights(Object.fromEntries(p.tickers.map((t) => [t, 1])));
      setSheet(true);
      setMirrorMsg("Basket copied from this sample post.");
      return;
    }
    setMirrorMsg(`Reading @${p.author.handle}'s posts…`);
    try {
      const res = await fetch(`/api/caller?source=${p.source}&handle=${encodeURIComponent(p.author.handle)}`);
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? "failed");
      const w = json.weights as Record<string, number>;
      if (Object.keys(w).length === 0) {
        setMirrorMsg(json.message ?? `@${p.author.handle} hasn't posted about a stock we can buy this week.`);
        return;
      }
      seen.current = new Set();
      setRemoved(new Set());
      setWeights(w);
      setSheet(true);
      sdk.haptics.impactOccurred("medium").catch(() => {});
      setMirrorMsg(`Basket copied from @${p.author.handle} (${json.posts} posts this week).`);
    } catch (e) {
      setMirrorMsg(e instanceof Error ? e.message : "Could not read that account");
    }
  }, []);

  const legs = useMemo(() => {
    const live: Record<string, number> = {};
    for (const [t, w] of Object.entries(weights)) if (quotes[t]) live[t] = w;
    return allocate(live, total);
  }, [weights, quotes, total]);
  const basketCount = legs.length;

  const featured = FEATURED.filter((t) => quotes[t]).slice(0, 4);
  const samples = data?.posts.filter((p) => p.id.startsWith("demo:")).length ?? 0;
  const feedState = !data ? "…" : samples === 0 ? "Live" : samples === data.posts.length ? "Sample" : "Live + sample";

  const status = data?.status;
  const notes: string[] = [];
  if (status) {
    for (const [name, s] of [
      ["Farcaster", status.farcaster],
      ["X", status.x],
    ] as const) {
      // A network that isn't set up shows sample posts, so there is nothing to report.
      if (s === "skipped" || s.status === "not_configured") continue;
      if (s.status === "error") notes.push(`${name}: ${s.message ?? "failed to load"}`);
      else if (s.message) notes.push(s.message);
    }
  }

  const seg = (active: boolean) =>
    `flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-sm font-semibold transition-colors ${active ? "bg-white text-[#17171a] shadow-sm" : "text-[#55544f] hover:text-[#17171a]"}`;
  const total$ = legs.reduce((s, l) => s + l.usd, 0);

  return (
    <div className="h-dvh bg-[#fdfdfc] text-[#17171a] lg:grid lg:grid-cols-[minmax(0,1fr)_390px] lg:pl-60">
      <AppNav active="/desk" mobile={false} />

      {/* LEFT: the feed */}
      <section className="flex h-full min-h-0 min-w-0 flex-col">
        <header className="flex shrink-0 flex-col gap-3 border-b border-[#e3e7f5] bg-white p-4">
          <div className="flex flex-wrap items-center justify-between gap-2 lg:hidden">
            <Link href="/" className="flex items-center gap-2.5">
              <Logo size={36} />
              <span className="text-xl font-semibold tracking-tight">Stock Reels</span>
              <span className="rounded-full bg-[#eef1ff] px-2.5 py-0.5 text-xs font-semibold text-[#0000ff]">Desk</span>
            </Link>
            <span className="flex items-center gap-4 text-sm font-medium text-[#55544f]">
              <span className="flex items-center gap-1.5">
                <span className={`h-2 w-2 rounded-full ${data?.marketOpen ? "bg-emerald-500" : "bg-amber-400"}`} />
                {data?.marketOpen ? "US market open" : "US market closed"}
              </span>
              <Link href="/feed" className="hover:text-[#17171a]">Feed</Link>
              <Link href="/community" className="hover:text-[#17171a]">Community</Link>
              <Link href="/baskets" className="hover:text-[#17171a]">Saved</Link>
            </span>
          </div>
          <div className="flex flex-wrap items-end justify-between gap-2">
            <div>
              <h1 className="font-display text-3xl font-extrabold tracking-[-0.03em]">
                Your feed <span className="font-accent font-normal italic">is your basket.</span>
              </h1>
              <p className="text-sm text-[#55544f]">Read the feed or add a stock, then buy the basket.</p>
            </div>
            <dl className="flex flex-wrap gap-2 text-xs font-semibold">
              {[
                ["Posts", String(posts.length)],
                ["Basket", `${basketCount} stocks`],
                ["Feed", feedState],
              ].map(([term, value]) => (
                <div key={term} className="flex gap-1.5 rounded-full bg-white px-3 py-1.5 ring-1 ring-[#e3e7f5]">
                  <dt className="text-[#8e8d88]">{term}</dt>
                  <dd>{value}</dd>
                </div>
              ))}
            </dl>
          </div>

          {featured.length ? (
            <div className="grid grid-cols-2 gap-2 xl:grid-cols-4" aria-label="Add a stock">
              {featured.map((t) => {
                const q = quotes[t];
                const up = (q.change24hPct ?? 0) >= 0;
                const added = (weights[t] ?? 0) > 0;
                return (
                  <button
                    key={t}
                    type="button"
                    onClick={() => pin(t)}
                    aria-label={`Add ${t} to your basket`}
                    className={`flex flex-col gap-2 rounded-2xl bg-white p-3 text-left transition ${added ? "ring-2 ring-[#0000ff]" : "ring-1 ring-[#e3e7f5] hover:-translate-y-0.5 hover:shadow-[0_14px_36px_rgba(0,10,120,0.12)]"}`}
                  >
                    <span className="flex items-center gap-2">
                      {q.iconUrl ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={q.iconUrl} alt="" className="h-8 w-8 rounded-full" />
                      ) : null}
                      <span className="flex-1 text-sm font-bold">{t}</span>
                      <span aria-hidden className={`grid h-6 w-6 place-items-center rounded-full text-sm font-bold ${added ? "bg-[#0000ff] text-white" : "bg-[#eef1ff] text-[#0000ff]"}`}>{added ? "✓" : "+"}</span>
                    </span>
                    <span className="flex items-baseline justify-between gap-2">
                      <span className="font-display text-lg font-bold tabular-nums">{usd(q.priceUsd)}</span>
                      {q.change24hPct != null ? (
                        <span className={`text-xs font-semibold ${up ? "text-emerald-600" : "text-rose-500"}`}>{up ? "▲" : "▼"} {Math.abs(q.change24hPct).toFixed(1)}%</span>
                      ) : null}
                    </span>
                  </button>
                );
              })}
            </div>
          ) : null}

          <div className="flex flex-wrap items-center gap-2">
            <div className="flex rounded-full bg-[#f5f4f0] p-1">
              <button type="button" onClick={() => setSource("all")} className={seg(source === "all")}>All</button>
              <button type="button" onClick={() => setSource("farcaster")} className={seg(source === "farcaster")} aria-label="Farcaster">
                <FarcasterMark className="h-4 w-4" />Farcaster
              </button>
              <button type="button" onClick={() => setSource("x")} className={seg(source === "x")} aria-label="X">
                <XMark className="h-3.5 w-3.5" title="X" />
              </button>
            </div>
            <div className="flex rounded-full bg-[#f5f4f0] p-1">
              <button type="button" onClick={() => setMode("cashtags")} className={seg(mode === "cashtags")}>$ Cashtags</button>
              <button type="button" onClick={() => setMode("mine")} className={seg(mode === "mine")}>My feed</button>
            </div>
            <button
              type="button"
              onClick={() => setShowConnect((v) => !v)}
              className="ml-auto rounded-full border border-black/10 bg-white px-4 py-2 text-sm font-semibold hover:bg-[#f5f4f0]"
            >
              {fid || username || handles ? "Accounts ✓" : "Connect accounts"}
            </button>
          </div>
          {showConnect ? (
            <div className="grid gap-3 rounded-2xl bg-[#f5f4f0] p-3 sm:grid-cols-2">
              <label className="flex flex-col gap-1.5 text-xs font-medium text-[#55544f]">
                Farcaster username {fid ? "(from your Farcaster client)" : ""}
                <input
                  value={username}
                  disabled={!!fid && !username}
                  placeholder="dwr"
                  onChange={(e) => setUsername(store("desk:username", e.target.value.trim()))}
                  className="rounded-xl border border-black/10 bg-white px-3 py-2 text-sm text-[#17171a] outline-none focus:border-[#0000ff]"
                />
              </label>
              <label className="flex flex-col gap-1.5 text-xs font-medium text-[#55544f]">
                X accounts you follow (comma separated)
                <input
                  value={handles}
                  placeholder="unusual_whales, zerohedge"
                  onChange={(e) => setHandles(store("desk:handles", e.target.value))}
                  className="rounded-xl border border-black/10 bg-white px-3 py-2 text-sm text-[#17171a] outline-none focus:border-[#0000ff]"
                />
              </label>
              <p className="text-[11px] text-[#8e8d88] sm:col-span-2">
                Read-only. We only read public posts; nothing is posted and no login is stored.
              </p>
            </div>
          ) : null}
          {data?.posts.some((p) => p.id.startsWith("demo:")) ? (
            <p className="rounded-xl bg-[#f3f5ff] px-3 py-2 text-xs text-[#3d3d45]">
              Posts marked Sample are for preview. Prices are real.
            </p>
          ) : null}
          {notes.map((n) => (
            <p key={n} className="text-xs text-amber-700">{n}</p>
          ))}
        </header>

        <div className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto p-3 pb-28 md:p-4 lg:pb-4">
          {loading ? (
            <div aria-busy className="flex animate-pulse flex-col gap-3">
              {[0, 1, 2].map((i) => (
                <div key={i} className="flex gap-3 rounded-[24px] bg-white p-4 ring-1 ring-black/5">
                  <div className="h-10 w-10 rounded-full bg-[#eee]" />
                  <div className="flex-1 space-y-2.5 pt-1">
                    <div className="h-3 w-1/3 rounded bg-[#eee]" />
                    <div className="h-3 w-full rounded bg-[#eee]" />
                    <div className="h-3 w-2/3 rounded bg-[#eee]" />
                  </div>
                </div>
              ))}
            </div>
          ) : error ? (
            <div className="rounded-[24px] bg-white p-8 text-center ring-1 ring-black/5">
              <p className="font-semibold text-rose-600">Could not load the feed</p>
              <p className="mt-1 text-sm text-[#55544f]">{error}</p>
              <button type="button" onClick={() => location.reload()} className="mt-4 rounded-full bg-[#17171a] px-5 py-2 text-sm font-semibold text-white">Try again</button>
            </div>
          ) : posts.length === 0 ? (
            <div className="flex flex-col items-center gap-3 rounded-[24px] bg-white p-10 text-center ring-1 ring-black/5">
              <Mascot kind="scout" className="h-24 w-24" />
              <p className="text-lg font-semibold">No posts about tokenized stocks right now</p>
              <p className="max-w-sm text-sm text-[#55544f]">
                {mode === "mine" ? "Nothing from the accounts you follow mentions a stock we can buy. Try Cashtags, or connect more accounts." : "Try the other source, or check back in a minute."}
              </p>
            </div>
          ) : (
            posts.map((p) => (
              <PostCard key={p.id} post={p} quotes={quotes} weights={weights} onRead={onRead} onPin={pin} onMirror={mirror} />
            ))
          )}
        </div>
      </section>

      {/* RIGHT: basket (bottom sheet on phones) */}
      <aside
        className={`fixed inset-x-0 bottom-0 z-40 flex max-h-[85dvh] flex-col gap-4 overflow-y-auto rounded-t-[28px] bg-white p-5 shadow-[0_-16px_50px_rgba(10,20,80,0.16)] transition-transform lg:static lg:m-4 lg:max-h-[calc(100dvh-2rem)] lg:translate-y-0 lg:rounded-[28px] lg:shadow-none lg:ring-1 lg:ring-black/5 ${sheet ? "translate-y-0" : "translate-y-[calc(100%-4.75rem)]"}`}
      >
        <button type="button" onClick={() => setSheet((v) => !v)} className="flex items-center justify-between lg:hidden" aria-expanded={sheet}>
          <span className="text-base font-semibold">Your basket · {basketCount}</span>
          <span className="text-sm font-medium text-[#0000ff]">{sheet ? "Close" : `$${total} · Review`}</span>
        </button>

        <div className="hidden items-center justify-between lg:flex">
          <h2 className="font-display text-2xl font-bold tracking-tight">Your basket</h2>
          <label className="flex items-center gap-2 text-xs font-medium text-[#55544f]">
            <input type="checkbox" checked={auto} onChange={(e) => setAuto(e.target.checked)} className="accent-[#0000ff]" />
            Build as I scroll
          </label>
        </div>
        <label className="flex items-center gap-2 text-xs font-medium text-[#55544f] lg:hidden">
          <input type="checkbox" checked={auto} onChange={(e) => setAuto(e.target.checked)} className="accent-[#0000ff]" />
          Build as I scroll
        </label>
        <ConnectWallet className="shrink-0 border border-[#0000ff] text-[#0000ff] hover:bg-[#eef1ff] lg:hidden" />
        {mirrorMsg ? <p className="rounded-xl bg-[#eef1ff] px-3 py-2 text-xs font-medium text-[#0000ff]">{mirrorMsg}</p> : null}

        {legs.length === 0 ? (
          <div className="flex flex-col items-center gap-3 rounded-[22px] bg-[#f5f4f0] p-6 text-center">
            <Mascot kind="follower" className="h-20 w-20" />
            <p className="font-semibold">Your feed is your basket.</p>
            <p className="text-sm leading-relaxed text-[#55544f]">
              Scroll. Every $TICKER you read lands here, weighted by how much people are talking about it. Tap a chip to pin one, or hit Copy basket on any post.
            </p>
          </div>
        ) : (
          <>
            <div>
              <p className="text-4xl font-semibold tracking-[-1.4px]">
                ${total$.toFixed(2)}
                <span className="ml-2 text-sm font-medium tracking-normal text-[#8e8d88]">across {legs.length} stock{legs.length > 1 ? "s" : ""}</span>
              </p>
              <div className="mt-3 flex h-2 overflow-hidden rounded-full bg-[#eee]">
                {legs.map((l, i) => (
                  <span key={l.ticker} style={{ width: `${l.share * 100}%`, background: BAR[i % BAR.length] }} />
                ))}
              </div>
            </div>
            <div className="grid grid-cols-3 gap-2">
              {TOTALS.map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => setTotal(n)}
                  className={`rounded-full py-2 text-sm font-semibold transition-colors ${total === n ? "bg-[#0000ff] text-white" : "bg-[#f5f4f0] text-[#17171a] hover:bg-[#eceae4]"}`}
                >
                  ${n}
                </button>
              ))}
            </div>
            <ul className="flex flex-col gap-2">
              {legs.map((l, i) => {
                const q = quotes[l.ticker];
                if (!q) return null;
                const up = (q.change24hPct ?? 0) >= 0;
                return (
                  <li key={l.ticker} className="flex items-center gap-3 rounded-2xl bg-[#f5f4f0] p-3">
                    <span className="h-9 w-1 shrink-0 rounded-full" style={{ background: BAR[i % BAR.length] }} />
                    {q.iconUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={q.iconUrl} alt="" className="h-9 w-9 rounded-xl" />
                    ) : null}
                    <div className="min-w-0 flex-1">
                      <p className="text-lg font-normal leading-none">{l.ticker}</p>
                      <p className="mt-1 text-xs text-[#8e8d88]">
                        {usd(q.priceUsd)}
                        {q.change24hPct != null ? (
                          <span className={up ? "text-emerald-600" : "text-rose-500"}> {up ? "▲" : "▼"} {Math.abs(q.change24hPct).toFixed(1)}%</span>
                        ) : null}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-semibold">${l.usd.toFixed(2)}</p>
                      <p className="text-[11px] text-[#8e8d88]">{Math.round(l.share * 100)}%</p>
                    </div>
                    <button type="button" onClick={() => drop(l.ticker)} aria-label={`Remove ${l.ticker}`} className="grid h-7 w-7 place-items-center rounded-full text-[#8e8d88] hover:bg-white hover:text-[#17171a]">✕</button>
                  </li>
                );
              })}
            </ul>
            <BasketBuy
              legs={legs.flatMap((l) => {
                const q = quotes[l.ticker];
                return q ? [{ address: q.address, symbol: q.symbol, usd: l.usd }] : [];
              })}
            />
            <button
              type="button"
              onClick={() => {
                writeSaved([{ at: Date.now(), legs: legs.map((l) => ({ ticker: l.ticker, usd: l.usd })) }, ...readSaved()]);
                setMirrorMsg("Saved. Find it under My baskets.");
              }}
              className="shrink-0 rounded-full border border-black/10 py-2.5 text-sm font-semibold hover:bg-[#f5f4f0]"
            >
              Save basket
            </button>
            <button
              type="button"
              onClick={() => {
                setWeights({});
                setRemoved(new Set());
                seen.current = new Set();
              }}
              className="text-xs text-[#8e8d88] underline"
            >
              Clear basket
            </button>
          </>
        )}
        <p className="text-[11px] leading-relaxed text-[#8e8d88]">
          Coinbase tokenized stocks are for eligible users outside the U.S. Prices are DEX prices on Base. Not financial advice.
        </p>
      </aside>
    </div>
  );
}

function PostCard({
  post,
  quotes,
  weights,
  onRead,
  onPin,
  onMirror,
}: {
  post: Post;
  quotes: Record<string, Quote>;
  weights: Record<string, number>;
  onRead: (p: Post) => void;
  onPin: (t: string) => void;
  onMirror: (p: Post) => void;
}) {
  const ref = useRef<HTMLElement>(null);

  // Counts as "read" after 60% of the post has been visible for a second.
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const io = new IntersectionObserver(
      ([e]) => {
        clearTimeout(timer);
        if (e.isIntersecting) timer = setTimeout(() => onRead(post), 1000);
      },
      { threshold: 0.6 },
    );
    io.observe(el);
    return () => {
      clearTimeout(timer);
      io.disconnect();
    };
  }, [post, onRead]);

  const parts = post.text.split(/(\$[A-Za-z]{1,6}\b)/g);
  const tickers = post.tickers.filter((t) => quotes[t]);

  return (
    <article ref={ref} className="rounded-[24px] bg-white p-4 ring-1 ring-black/5 md:p-5">
      <div className="flex items-center gap-3">
        {post.author.avatar ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={post.author.avatar} alt="" className="h-10 w-10 rounded-full bg-[#eee]" />
        ) : (
          <div className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-[#0000ff]/10 text-sm font-bold uppercase text-[#0000ff]">
            {post.author.name.slice(0, 1)}
          </div>
        )}
        <div className="min-w-0 flex-1 text-sm">
          <p className="truncate font-semibold">{post.author.name}</p>
          <p className="truncate text-xs text-[#8e8d88]" suppressHydrationWarning>
            @{post.author.handle} · {ago(post.timestamp)}
          </p>
        </div>
        <span className="flex items-center gap-1.5 rounded-full bg-[#f5f4f0] px-2.5 py-1.5" title={post.source === "x" ? "X" : "Farcaster"}>
          {post.source === "x" ? <XMark className="h-3.5 w-3.5" title="X" /> : <FarcasterMark className="h-4 w-4" />}
        </span>
        {post.id.startsWith("demo:") ? (
          <span className="rounded-full bg-[#eef1ff] px-2.5 py-1 text-xs font-semibold text-[#0000ff]">Sample</span>
        ) : null}
        <button
          type="button"
          onClick={() => onMirror(post)}
          className="rounded-full bg-[#17171a] px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#2c2c30]"
        >
          Copy basket
        </button>
      </div>

      <p className="mt-3 whitespace-pre-wrap break-words text-[15px] leading-relaxed text-[#17171a]">
        {parts.map((s, i) =>
          /^\$[A-Za-z]{1,6}$/.test(s) && quotes[s.slice(1).toUpperCase()] ? (
            <b key={i} className="text-[#0000ff]">{s}</b>
          ) : (
            <span key={i}>{s}</span>
          ),
        )}
      </p>
      {post.image ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={post.image} alt="" loading="lazy" className="mt-3 max-h-72 w-full rounded-2xl object-cover" />
      ) : null}

      {tickers.length ? (
        <div className="mt-3 flex flex-wrap gap-2">
          {tickers.map((t) => {
            const q = quotes[t];
            const up = (q.change24hPct ?? 0) >= 0;
            const inBasket = (weights[t] ?? 0) > 0;
            return (
              <button
                key={t}
                type="button"
                onClick={() => onPin(t)}
                className={`flex items-center gap-2 rounded-full border px-3 py-1.5 text-sm transition-colors ${inBasket ? "border-emerald-300 bg-emerald-50" : "border-black/10 bg-white hover:bg-[#f5f4f0]"}`}
              >
                {q.iconUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={q.iconUrl} alt="" className="h-5 w-5 rounded-md" />
                ) : null}
                <span className="font-normal">{t}</span>
                <span className="text-[#55544f]">{usd(q.priceUsd)}</span>
                {q.change24hPct != null ? (
                  <span className={up ? "text-emerald-600" : "text-rose-500"}>{up ? "▲" : "▼"}{Math.abs(q.change24hPct).toFixed(1)}%</span>
                ) : null}
                <span className={inBasket ? "font-semibold text-emerald-700" : "text-[#8e8d88]"}>{inBasket ? "in basket" : "+ basket"}</span>
              </button>
            );
          })}
        </div>
      ) : null}

      <a href={post.url} target="_blank" rel="noreferrer" className="mt-3 flex items-center gap-3 text-xs text-[#8e8d88] hover:text-[#17171a]">
        <span>♥ {compact(post.likes)}</span>
        <span>↻ {compact(post.reposts)}</span>
        <span>💬 {compact(post.replies)}</span>
        <span className="ml-auto">Open on {post.source === "x" ? "X" : "Farcaster"} ↗</span>
      </a>
    </article>
  );
}
