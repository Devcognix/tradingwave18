"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { fmtChange, fmtPct, fmtPrice, mget, useMarketSubscription, useQuotes, type BarsResponse } from "@/lib/market";
import { EASE } from "./Kinetic";

/* Every market the hero rotates through. Each one is read from TradingWave's own data pipeline (or Coinbase for crypto);
   the venue label is the exchange that instrument really trades on. */
const MARKETS = [
  { id: "NIFTY50", name: "NIFTY 50", venue: "NSE", group: "India" },
  { id: "SENSEX", name: "SENSEX", venue: "BSE", group: "India" },
  { id: "BANKNIFTY", name: "BANK NIFTY", venue: "NSE", group: "India" },
  { id: "GOLD", name: "Gold", venue: "COMEX", group: "Commodities" },
  { id: "WTI", name: "WTI Crude", venue: "NYMEX", group: "Commodities" },
  { id: "USDINR", name: "USD/INR", venue: "FX", group: "Currencies" },
  { id: "BTCUSD", name: "BTC/USD", venue: "Coinbase", group: "Crypto" },
  { id: "ETHUSD", name: "ETH/USD", venue: "Coinbase", group: "Crypto" },
  { id: "NDX", name: "NASDAQ 100", venue: "Nasdaq", group: "United States" },
  { id: "SPX", name: "S&P 500", venue: "NYSE", group: "United States" },
  { id: "N225", name: "NIKKEI 225", venue: "TSE", group: "Asia" },
  { id: "FTSE", name: "FTSE 100", venue: "LSE", group: "Europe" },
] as const;
const IDS = MARKETS.map((m) => m.id);
const DWELL = 7000;
const W = 1000, H = 420, PAD_T = 30, PAD_B = 34;

function geometry(r: BarsResponse | undefined) {
  const b = r?.bars ?? [];
  if (b.length < 10) return null;
  const cs = b.map((x) => x.c);
  const mn = Math.min(...cs), mx = Math.max(...cs), pad = (mx - mn) * 0.08 || 1, lo = mn - pad, hiV = mx + pad;
  const y = (v: number) => PAD_T + (1 - (v - lo) / (hiV - lo)) * (H - PAD_T - PAD_B);
  const xy = cs.map((c, i) => [(i / (cs.length - 1)) * W, y(c)] as const);
  const line = xy.map(([a, b2], i) => `${i ? "L" : "M"}${a.toFixed(1)},${b2.toFixed(1)}`).join(" ");
  const ticks = [0, 0.25, 0.5, 0.75, 1].map((f) => lo + f * (hiV - lo));
  const months: { x: number; label: string }[] = [];
  let last = "";
  b.forEach((row, i) => {
    const m = new Date(row.t * 1000).toLocaleString("en-IN", { month: "short", timeZone: "Asia/Kolkata" });
    if (m !== last && i > 3 && i < b.length - 4) months.push({ x: xy[i][0], label: m });
    last = m;
  });
  return { b, xy, line, area: `${line} L${W},${H} L0,${H} Z`, ticks, y, months, first: cs[0], lastC: cs[cs.length - 1], decimals: r!.decimals, source: r!.source };
}

/** The hero chart: a year of daily closes for each connected market, rotating on its own. Hover pauses; click picks one. */
export function HeroChart() {
  useMarketSubscription(IDS as unknown as string[]);
  const quotes = useQuotes(IDS as unknown as string[]);
  const reduce = useReducedMotion();
  const [bars, setBars] = useState<Record<string, BarsResponse>>({});
  const [idx, setIdx] = useState(0);
  const [paused, setPaused] = useState(false);
  const [hi, setHi] = useState<number | null>(null);
  const started = useRef(Date.now());
  const [tick, setTick] = useState(0);
  const rail = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = rail.current, b = el?.children[idx] as HTMLElement | undefined;
    if (el && b) el.scrollTo({ left: Math.max(0, b.offsetLeft - el.clientWidth / 2 + b.clientWidth / 2), behavior: "smooth" });
  }, [idx]);

  useEffect(() => {
    IDS.forEach((id) => mget<BarsResponse>(`/market/bars?id=${id}&tf=1d&limit=250`).then((r) => setBars((p) => ({ ...p, [id]: r }))).catch(() => {}));
  }, []);

  const ready = IDS.filter((id) => (bars[id]?.bars.length ?? 0) >= 10);
  // advance through markets that have data
  useEffect(() => {
    if (paused || reduce || ready.length < 2) return;
    started.current = Date.now();
    const t = setInterval(() => {
      const p = (Date.now() - started.current) / DWELL;
      if (p >= 1) {
        started.current = Date.now(); setHi(null);
        setIdx((i) => { for (let k = 1; k <= IDS.length; k++) { const n = (i + k) % IDS.length; if ((bars[IDS[n]]?.bars.length ?? 0) >= 10) return n; } return i; });
      }
      setTick((x) => x + 1);
    }, 100);
    return () => clearInterval(t);
  }, [paused, reduce, ready.length, bars, idx]);

  const m = MARKETS[idx];
  const q = quotes[idx];
  const g = useMemo(() => geometry(bars[m.id]), [bars, m.id]);
  const live = q && q.price !== null;
  const span = g ? ((g.lastC - g.first) / g.first) * 100 : null;
  const since = g ? new Date(g.b[0].t * 1000).toLocaleDateString("en-IN", { month: "short", year: "numeric" }) : "";
  const pt = g && hi !== null ? g.b[hi] : null;
  const progress = paused || reduce ? 0 : Math.min(1, (Date.now() - started.current) / DWELL);
  void tick;

  return (
    <div className="relative" onMouseEnter={() => setPaused(true)} onMouseLeave={() => { setPaused(false); setHi(null); }}>
      {/* connected markets rail */}
      <div ref={rail} className="-mx-1 mb-7 flex gap-1 overflow-x-auto pb-1 [mask-image:linear-gradient(90deg,#000_88%,transparent)] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden" role="tablist" aria-label="Markets">
        {MARKETS.map((mk, i) => {
          const on = i === idx, has = (bars[mk.id]?.bars.length ?? 0) >= 10, qq = quotes[i];
          const up = (qq?.change ?? 0) >= 0;
          return (
            <button key={mk.id} role="tab" aria-selected={on} disabled={!has}
              onClick={() => { setIdx(i); setHi(null); started.current = Date.now(); }}
              className={`group relative shrink-0 overflow-hidden px-3 pb-2.5 pt-2 text-left transition-colors duration-300 disabled:opacity-30 ${on ? "bg-white/[0.07]" : "hover:bg-white/[0.04]"}`}>
              <span className="flex items-center gap-1.5 font-mono text-[9.5px] uppercase tracking-[0.16em] text-white/40">
                <span className={`h-1 w-1 rounded-full ${qq?.status === "live" ? "bg-[#5FD3A1]" : "bg-white/40"}`} />{mk.venue}
              </span>
              <span className={`mt-1 block whitespace-nowrap text-[12.5px] font-medium ${on ? "text-white" : "text-white/60 group-hover:text-white/85"}`}>{mk.name}</span>
              <span className={`num block text-[10.5px] ${up ? "text-[#5FD3A1]" : "text-[#F2707B]"} ${qq?.change_pct == null ? "opacity-0" : ""}`}>{fmtPct(qq?.change_pct)}</span>
              <span className="absolute inset-x-0 bottom-0 h-px bg-white/10" />
              {on && <span className="absolute bottom-0 left-0 h-px bg-white" style={{ width: paused || reduce ? "100%" : `${progress * 100}%` }} />}
            </button>
          );
        })}
      </div>

      <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-3 border-b border-white/10 pb-5">
        <AnimatePresence mode="wait">
          <motion.div key={m.id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.45, ease: EASE }}>
            <div className="font-mono text-[11px] uppercase tracking-[0.18em] text-white/45">
              {m.name} · {m.group} · {pt ? new Date(pt.t * 1000).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" }) : "Last"}
            </div>
            <div className="num mt-2 font-display text-[2.4rem] font-medium leading-none tracking-[-0.03em] md:text-[3rem]">
              {pt ? fmtPrice(pt.c, g!.decimals) : live ? fmtPrice(q!.price, q!.decimals) : g ? fmtPrice(g.lastC, g.decimals) : <span className="inline-block h-10 w-56 animate-pulse rounded-sm bg-white/10 align-middle" />}
            </div>
          </motion.div>
        </AnimatePresence>
        <dl className="flex gap-8 text-[13px]">
          <div><dt className="text-white/45">Day</dt><dd className={`num mt-1 ${live && (q!.change ?? 0) < 0 ? "text-[#F2707B]" : "text-[#5FD3A1]"}`}>{live && q!.change !== null ? `${fmtChange(q!.change, q!.decimals)} (${fmtPct(q!.change_pct)})` : "—"}</dd></div>
          <div><dt className="text-white/45">Since {since || "—"}</dt><dd className={`num mt-1 ${span !== null && span < 0 ? "text-[#F2707B]" : "text-[#5FD3A1]"}`}>{span !== null ? fmtPct(span) : "—"}</dd></div>
          <div className="hidden sm:block"><dt className="text-white/45">Source</dt><dd className="mt-1 max-w-[13rem] truncate text-white/75">{g?.source ?? q?.source ?? "—"}</dd></div>
        </dl>
      </div>

      <div className="relative mt-2 h-[240px] [--pr:0px] md:h-[300px] md:pr-14 md:[--pr:3.5rem]">
        {g ? (
          <svg key={m.id} viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" className="h-full w-full cursor-crosshair overflow-visible" role="img"
            aria-label={`${m.name} daily closes over the last ${g.b.length} sessions`}
            onPointerMove={(e) => { const r = (e.currentTarget as SVGSVGElement).getBoundingClientRect(); setHi(Math.max(0, Math.min(g.b.length - 1, Math.round(((e.clientX - r.left) / r.width) * (g.b.length - 1))))); }}
            onPointerLeave={() => setHi(null)}>
            <defs><linearGradient id="heroArea" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#fff" stopOpacity=".10" /><stop offset="1" stopColor="#fff" stopOpacity="0" /></linearGradient></defs>
            {g.ticks.map((t, i) => <line key={i} x1="0" x2={W} y1={g.y(t)} y2={g.y(t)} stroke="#fff" strokeOpacity=".07" vectorEffect="non-scaling-stroke" />)}
            <motion.path d={g.area} fill="url(#heroArea)" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 1.2, delay: 1 }} />
            <motion.path d={g.line} fill="none" stroke="#fff" strokeWidth="1.6" vectorEffect="non-scaling-stroke" strokeLinejoin="round"
              initial={{ pathLength: reduce ? 1 : 0 }} animate={{ pathLength: 1 }} transition={{ duration: 1.8, ease: EASE, delay: 0.1 }} />
            {hi !== null && <line x1={g.xy[hi][0]} x2={g.xy[hi][0]} y1="0" y2={H} stroke="#fff" strokeOpacity=".35" vectorEffect="non-scaling-stroke" strokeDasharray="3 4" />}
          </svg>
        ) : <div className="h-full w-full animate-pulse bg-white/[0.03]" />}
        {g && (
          <>
            <motion.span key={`dot-${m.id}`} initial={{ opacity: 0, scale: 0.4 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: reduce ? 0 : 1.8, duration: 0.5 }}
              className="pointer-events-none absolute h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white"
              style={{ left: `calc(${(hi ?? g.xy.length - 1) / (g.xy.length - 1)} * (100% - var(--pr)))`, top: `${(g.xy[hi ?? g.xy.length - 1][1] / H) * 100}%` }}>
              {hi === null && <span className="absolute inset-0 animate-ping rounded-full bg-white/60" />}
            </motion.span>
            <div className="pointer-events-none absolute inset-y-0 right-0 hidden flex-col justify-between py-[3%] text-right font-mono text-[10.5px] text-white/35 md:flex">
              {[...g.ticks].reverse().map((t, i) => <span key={i} className="num">{fmtPrice(t, g.decimals > 2 ? 2 : 0)}</span>)}
            </div>
            <div className="pointer-events-none absolute bottom-0 left-0 right-0 hidden font-mono text-[10.5px] text-white/35 md:right-14 md:block">
              {g.months.map((mo) => <span key={mo.x} className="absolute -translate-x-1/2" style={{ left: `${(mo.x / W) * 100}%` }}>{mo.label}</span>)}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
