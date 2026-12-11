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

/** The hero: every connected market on a slowly turning ring around the TradingWave hub. Data pulses run along each
    connector into the centre, which shows the selected market's live price and its year of closes. Hover pauses; click picks. */
export function HeroChart() {
  useMarketSubscription(IDS as unknown as string[]);
  const quotes = useQuotes(IDS as unknown as string[]);
  const reduce = useReducedMotion();
  const [bars, setBars] = useState<Record<string, BarsResponse>>({});
  const [idx, setIdx] = useState(0);
  const [paused, setPaused] = useState(false);
  const [rot, setRot] = useState(0);
  const last = useRef(0), sinceSwitch = useRef(0);

  useEffect(() => {
    IDS.forEach((id) => mget<BarsResponse>(`/market/bars?id=${id}&tf=1d&limit=250`).then((r) => setBars((p) => ({ ...p, [id]: r }))).catch(() => {}));
  }, []);

  useEffect(() => {
    if (reduce) return;
    let raf = 0;
    const loop = (now: number) => {
      const dt = last.current ? Math.min(64, now - last.current) : 16; last.current = now;
      if (!paused) {
        setRot((r) => (r + dt * 0.006) % 360);
        sinceSwitch.current += dt;
        if (sinceSwitch.current > 4200) {
          sinceSwitch.current = 0;
          setIdx((i) => { for (let k = 1; k <= IDS.length; k++) { const n = (i + k) % IDS.length; if ((bars[IDS[n]]?.bars.length ?? 0) >= 10) return n; } return i; });
        }
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => { cancelAnimationFrame(raf); last.current = 0; };
  }, [paused, reduce, bars]);

  const m = MARKETS[idx], q = quotes[idx];
  const g = useMemo(() => geometry(bars[m.id]), [bars, m.id]);
  const live = q && q.price !== null;
  const price = live ? fmtPrice(q!.price, q!.decimals) : g ? fmtPrice(g.lastC, g.decimals) : null;
  const up = (q?.change ?? 0) >= 0;
  const n = MARKETS.length, R = 41; // ring radius as % of the box

  return (
    <div className="relative mx-auto aspect-square w-[80%] max-w-[600px] select-none sm:w-full" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
      <svg viewBox="0 0 100 100" className="absolute inset-0 h-full w-full overflow-visible" aria-hidden="true">
        <defs>
          <radialGradient id="hubGlow"><stop offset="0" stopColor="#fff" stopOpacity=".10" /><stop offset="1" stopColor="#fff" stopOpacity="0" /></radialGradient>
        </defs>
        <circle cx="50" cy="50" r="30" fill="url(#hubGlow)" />
        <circle cx="50" cy="50" r="21" fill="#0B1B33" fillOpacity=".55" stroke="#fff" strokeOpacity=".16" strokeWidth=".2" />
        <circle cx="50" cy="50" r={R} fill="none" stroke="#fff" strokeOpacity=".12" strokeWidth=".18" />
        <circle cx="50" cy="50" r={R - 6} fill="none" stroke="#fff" strokeOpacity=".07" strokeWidth=".15" strokeDasharray=".5 1.4"
          transform={`rotate(${-rot * 1.6} 50 50)`} />
        <circle cx="50" cy="50" r={R + 5} fill="none" stroke="#fff" strokeOpacity=".05" strokeWidth=".15" strokeDasharray="6 3 1 3"
          transform={`rotate(${rot * 0.8} 50 50)`} />
        {MARKETS.map((mk, i) => {
          const a = ((i / n) * 360 + rot - 90) * (Math.PI / 180), x = 50 + R * Math.cos(a), y = 50 + R * Math.sin(a);
          const on = i === idx, qq = quotes[i], dn = (qq?.change ?? 0) < 0;
          const hx = 50 + 21 * Math.cos(a), hy = 50 + 21 * Math.sin(a);
          const col = dn ? "#8C1E13" : "#36F33C";
          return (
            <g key={mk.id}>
              <line x1={hx} y1={hy} x2={x} y2={y} stroke="#fff" strokeOpacity={on ? 0.45 : 0.08} strokeWidth={on ? 0.22 : 0.14} />
              {!reduce && (
                <circle r={on ? 0.75 : 0.45} fill={on ? "#fff" : col}>
                  <animateMotion dur={`${2.2 + (i % 4) * 0.45}s`} repeatCount="indefinite" path={`M${x.toFixed(2)},${y.toFixed(2)} L${hx.toFixed(2)},${hy.toFixed(2)}`} />
                  <animate attributeName="opacity" values="0;1;1;0" keyTimes="0;.15;.8;1" dur={`${2.2 + (i % 4) * 0.45}s`} repeatCount="indefinite" />
                </circle>
              )}
            </g>
          );
        })}
        {/* the hub's year of closes */}
        {g && (
          <g transform="translate(38 58.5) scale(.024 .019)" className="max-sm:hidden">
            <motion.path key={m.id} d={g.line} fill="none" stroke="#fff" strokeOpacity=".9" strokeWidth="1.4" vectorEffect="non-scaling-stroke"
              initial={{ pathLength: reduce ? 1 : 0 }} animate={{ pathLength: 1 }} transition={{ duration: 1.4, ease: EASE }} />
          </g>
        )}
      </svg>

      {/* nodes */}
      {MARKETS.map((mk, i) => {
        const a = ((i / n) * 360 + rot - 90) * (Math.PI / 180), x = 50 + R * Math.cos(a), y = 50 + R * Math.sin(a);
        const on = i === idx, qq = quotes[i], has = (bars[mk.id]?.bars.length ?? 0) >= 10, dn = (qq?.change ?? 0) < 0;
        return (
          <button key={mk.id} disabled={!has} onClick={() => { setIdx(i); sinceSwitch.current = 0; }}
            className={`absolute -translate-x-1/2 -translate-y-1/2 whitespace-nowrap border px-1.5 py-1 text-center sm:px-2.5 sm:py-1.5 backdrop-blur-sm transition-[background,border-color,transform] duration-300 disabled:opacity-40 ${on ? "scale-110 border-white/60 bg-white/[0.12]" : "border-white/15 bg-[#0B1B33]/80 hover:border-white/40"}`}
            style={{ left: `${x}%`, top: `${y}%` }} aria-pressed={on} aria-label={`${mk.name}, ${mk.venue}`}>
            <span className="block font-mono text-[7.5px] uppercase tracking-[0.16em] text-white/45 sm:text-[8.5px]">{mk.venue}</span>
            <span className={`block text-[10px] font-medium leading-tight sm:text-[11.5px] ${on ? "text-white" : "text-white/75"}`}>{mk.name}</span>
            <span className={`num block text-[10px] ${dn ? "text-[#E0584C]" : "text-[#36F33C]"} ${qq?.change_pct == null ? "opacity-0" : ""}`}>{fmtPct(qq?.change_pct)}</span>
          </button>
        );
      })}

      {/* hub */}
      <div className="pointer-events-none absolute left-1/2 top-1/2 w-[44%] -translate-x-1/2 -translate-y-1/2 text-center">
        <AnimatePresence mode="wait">
          <motion.div key={m.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.4, ease: EASE }}>
            <div className="font-mono text-[9.5px] uppercase tracking-[0.2em] text-white/45">{m.venue} · {m.group}</div>
            <div className="mt-1 text-[11px] font-medium text-white/85 sm:mt-1.5 sm:text-[13px]">{m.name}</div>
            <div className="num mt-1 font-display text-[1.15rem] font-medium leading-none tracking-[-0.03em] sm:text-[2.1rem]">{price ?? "—"}</div>
            <div className={`num mt-1.5 text-[12px] ${up ? "text-[#36F33C]" : "text-[#E0584C]"}`}>{live && q!.change !== null ? `${fmtChange(q!.change, q!.decimals)} (${fmtPct(q!.change_pct)})` : ""}</div>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
