"use client";
import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { fmtChange, fmtPct, fmtPrice, useMarketFetch, useMarketSubscription, useQuote, type BarsResponse } from "@/lib/market";
import { EASE } from "./Kinetic";

const W = 1000, H = 420, PAD_T = 30, PAD_B = 34;

/** A year of NIFTY 50 daily closes from the data pipeline, drawn as one white line on navy. Hover reads any close. */
export function HeroChart() {
  useMarketSubscription(["NIFTY50"]);
  const q = useQuote("NIFTY50");
  const { data } = useMarketFetch<BarsResponse>("/market/bars?id=NIFTY50&tf=1d&limit=250", 1800000);
  const [hi, setHi] = useState<number | null>(null);
  const g = useMemo(() => {
    const b = data?.bars ?? [];
    if (b.length < 10) return null;
    const cs = b.map((x) => x.c);
    const mn = Math.min(...cs), mx = Math.max(...cs), pad = (mx - mn) * 0.08, lo = mn - pad, hiV = mx + pad;
    const y = (v: number) => PAD_T + (1 - (v - lo) / (hiV - lo)) * (H - PAD_T - PAD_B);
    const xy = cs.map((c, i) => [(i / (cs.length - 1)) * W, y(c)] as const);
    const line = xy.map(([a, b2], i) => `${i ? "L" : "M"}${a.toFixed(1)},${b2.toFixed(1)}`).join(" ");
    const ticks = [0, 0.25, 0.5, 0.75, 1].map((f) => lo + f * (hiV - lo));
    const months: { x: number; label: string }[] = [];
    let last = "";
    b.forEach((r, i) => {
      const m = new Date(r.t * 1000).toLocaleString("en-IN", { month: "short", timeZone: "Asia/Kolkata" });
      if (m !== last && i > 3) { months.push({ x: xy[i][0], label: m }); }
      last = m;
    });
    return { b, xy, line, area: `${line} L${W},${H} L0,${H} Z`, ticks, y, months, first: cs[0], lastC: cs[cs.length - 1], decimals: data!.decimals };
  }, [data]);

  const live = q && q.price !== null;
  const yr = g ? ((g.lastC - g.first) / g.first) * 100 : null;
  const pt = g && hi !== null ? g.b[hi] : null;

  return (
    <div className="relative">
      <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-3 border-b border-white/10 pb-5">
        <div>
          <div className="font-mono text-[11px] uppercase tracking-[0.18em] text-white/45">NIFTY 50 · {pt ? new Date(pt.t * 1000).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" }) : "Last"}</div>
          <div className="num mt-2 font-display text-[2.4rem] font-medium leading-none tracking-[-0.03em] md:text-[3rem]">
            {pt ? fmtPrice(pt.c, g!.decimals) : live ? fmtPrice(q!.price, q!.decimals) : <span className="inline-block h-10 w-56 animate-pulse rounded-sm bg-white/10 align-middle" />}
          </div>
        </div>
        <dl className="flex gap-8 text-[13px]">
          <div><dt className="text-white/45">Day</dt><dd className={`num mt-1 ${live && (q!.change ?? 0) < 0 ? "text-[#F2707B]" : "text-[#5FD3A1]"}`}>{live ? `${fmtChange(q!.change, q!.decimals)} (${fmtPct(q!.change_pct)})` : "—"}</dd></div>
          <div><dt className="text-white/45">12 months</dt><dd className={`num mt-1 ${yr !== null && yr < 0 ? "text-[#F2707B]" : "text-[#5FD3A1]"}`}>{yr !== null ? fmtPct(yr) : "—"}</dd></div>
          <div className="hidden sm:block"><dt className="text-white/45">Source</dt><dd className="mt-1 max-w-[14rem] truncate text-white/75">{data?.source ?? q?.source ?? "—"}</dd></div>
        </dl>
      </div>
      <div className="relative mt-2 h-[260px] [--pr:0px] md:h-[340px] md:pr-14 md:[--pr:3.5rem]">
        {g ? (
          <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" className="h-full w-full cursor-crosshair overflow-visible" role="img"
            aria-label={`NIFTY 50 daily closes over the last ${g.b.length} sessions`}
            onPointerMove={(e) => { const r = (e.currentTarget as SVGSVGElement).getBoundingClientRect(); setHi(Math.max(0, Math.min(g.b.length - 1, Math.round(((e.clientX - r.left) / r.width) * (g.b.length - 1))))); }}
            onPointerLeave={() => setHi(null)}>
            <defs>
              <linearGradient id="heroArea" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#fff" stopOpacity=".10" /><stop offset="1" stopColor="#fff" stopOpacity="0" /></linearGradient>
            </defs>
            {g.ticks.map((t, i) => <line key={i} x1="0" x2={W} y1={g.y(t)} y2={g.y(t)} stroke="#fff" strokeOpacity=".07" vectorEffect="non-scaling-stroke" />)}
            <motion.path d={g.area} fill="url(#heroArea)" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 1.6, delay: 1.4 }} />
            <motion.path d={g.line} fill="none" stroke="#fff" strokeWidth="1.6" vectorEffect="non-scaling-stroke" strokeLinejoin="round"
              initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 2.4, ease: EASE, delay: 0.4 }} />
            {hi !== null && <line x1={g.xy[hi][0]} x2={g.xy[hi][0]} y1="0" y2={H} stroke="#fff" strokeOpacity=".35" vectorEffect="non-scaling-stroke" strokeDasharray="3 4" />}
          </svg>
        ) : <div className="h-full w-full animate-pulse bg-white/[0.03]" />}
        {g && (
          <>
            <motion.span initial={{ opacity: 0, scale: 0.4 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 2.7, duration: 0.6 }}
              className="pointer-events-none absolute h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white"
              style={{ left: `calc(${((hi ?? g.xy.length - 1) / (g.xy.length - 1))} * (100% - var(--pr)))`, top: `${((g.xy[hi ?? g.xy.length - 1][1]) / H) * 100}%` }}>
              {hi === null && <span className="absolute inset-0 animate-ping rounded-full bg-white/60" />}
            </motion.span>
            <div className="pointer-events-none absolute inset-y-0 right-0 hidden flex-col justify-between py-[3%] text-right font-mono text-[10.5px] text-white/35 md:flex">
              {[...g.ticks].reverse().map((t, i) => <span key={i} className="num">{fmtPrice(t, 0)}</span>)}
            </div>
            <div className="pointer-events-none absolute bottom-0 left-0 right-0 hidden font-mono md:right-14 text-[10.5px] text-white/35 md:block">
              {g.months.map((m) => <span key={m.x} className="absolute -translate-x-1/2" style={{ left: `${(m.x / W) * 100}%` }}>{m.label}</span>)}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
