"use client";
import { useEffect, useState } from "react";
import Link from "next/link";

/* The TradingWave mark: a solid ink square with a W cut through it as one unbroken line. Its last stroke climbs
   past the first, so the W also reads as a price path that ends higher. Flat, one colour, legible at 16 px. */
export function LogoMark({ size = 28, className, inverse }: { size?: number; className?: string; inverse?: boolean }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true" className={className}>
      <rect width="32" height="32" fill={inverse ? "#FFFFFF" : "#0B1B33"} />
      <path d="M5 9.5 L10.8 23.5 L16 14.5 L21.2 23.5 L27 6.5" fill="none" stroke={inverse ? "#0B1B33" : "#FFFFFF"} strokeWidth="2.6" strokeLinejoin="miter" strokeMiterlimit="10" />
    </svg>
  );
}

export function Wordmark({ className = "" }: { className?: string }) {
  return <span className={`font-display text-[14px] font-semibold uppercase leading-none !tracking-[0.2em] ${className}`}>TradingWave</span>;
}

const UP = "#36F33C", DN = "#8C1E13";
const N = 9, VW = 48, VH = 32, BW = 3.2, M = 2, GAP = (VW - 2 * M - N * BW) / (N - 1), A = 8.5, WICK = 2.6, MINB = 2.2;
function candles(t: number) {
  const c = Array.from({ length: N + 1 }, (_, k) => VH / 2 - A * Math.sin(2 * Math.PI * ((k - 1) / N) - 2 * Math.PI * t));
  return Array.from({ length: N }, (_, i) => {
    const o = c[i], cl = c[i + 1];
    let top = Math.min(o, cl), bot = Math.max(o, cl);
    if (bot - top < MINB) { const m = (top + bot) / 2; top = m - MINB / 2; bot = m + MINB / 2; }
    return { x: M + i * (BW + GAP), top, bot, up: cl < o };
  });
}

/* The animated TradingWave mark: nine real candlesticks (open = previous close) riding a travelling wave.
   A candle is green while price rises and red while it falls, so the colours move with the wave. */
export function CandleMark({ height = 26, className }: { height?: number; className?: string }) {
  const [t, setT] = useState(0.12);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0; const t0 = performance.now();
    const loop = (now: number) => { setT(0.12 + (now - t0) / 4200); raf = requestAnimationFrame(loop); };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, []);
  return (
    <svg height={height} width={(height * VW) / VH} viewBox={`0 0 ${VW} ${VH}`} aria-hidden="true" className={className}>
      {candles(t).map((k, i) => {
        const col = k.up ? UP : DN, cx = k.x + BW / 2;
        return (
          <g key={i}>
            <line x1={cx} x2={cx} y1={k.top - WICK} y2={k.bot + WICK} stroke={col} strokeWidth="0.8" />
            <rect x={k.x} y={k.top} width={BW} height={k.bot - k.top} rx="0.35" fill={col} />
          </g>
        );
      })}
    </svg>
  );
}

/* The word WAVE drawn as candlesticks: each column of the letterforms is one candle, green where the stroke climbs
   and red where it falls. On load the candles rise into place left to right, then ride a slow travelling wave. */
const WAVE_W = 148.12, WAVE_BW = 1.91;
const WAVE_C: [number, number, number, number][] = [[0.0,0.0,5.5,1],[3.08,0.0,16.05,0],[6.16,0.0,26.61,0],[9.24,9.9,32.0,0],[12.32,20.01,32.0,0],[15.4,8.25,31.34,1],[18.47,0.0,20.89,1],[21.55,0.0,13.86,1],[24.63,0.22,24.19,0],[27.71,12.1,32.0,1],[30.79,19.02,32.0,0],[33.87,5.61,32.0,1],[36.95,0.0,23.2,1],[40.03,0.0,12.65,1],[43.11,0.0,2.09,1],[49.26,29.91,32.0,1],[52.34,20.89,32.0,1],[55.42,11.77,32.0,1],[58.5,2.64,26.83,1],[61.58,0.0,17.04,1],[61.58,19.46,25.29,0],[64.66,0.0,8.14,1],[64.66,19.46,25.29,1],[67.74,0.0,17.92,0],[67.74,19.46,25.29,1],[70.82,3.41,27.71,0],[73.9,12.54,32.0,0],[76.98,21.66,32.0,0],[80.05,30.79,32.0,0],[86.21,0.0,1.65,1],[89.29,0.0,10.67,0],[92.37,0.0,19.79,0],[95.45,3.63,28.92,0],[98.53,13.75,32.0,0],[101.61,23.42,32.0,0],[104.69,13.86,32.0,1],[107.77,3.85,29.03,1],[110.85,0.0,19.9,1],[113.92,0.0,10.78,1],[117.0,0.0,1.65,1],[126.24,0.0,32.0,1],[129.32,0.0,32.0,1],[132.4,0.0,6.27,1],[132.4,12.76,18.91,0],[132.4,25.73,32.0,1],[135.48,0.0,6.27,1],[135.48,12.76,18.91,0],[135.48,25.73,32.0,1],[138.56,0.0,6.27,1],[138.56,12.76,18.91,0],[138.56,25.73,32.0,1],[141.64,0.0,6.27,1],[141.64,12.76,18.91,0],[141.64,25.73,32.0,1],[144.71,0.0,6.27,1],[144.71,12.76,18.91,0],[144.71,25.73,32.0,1]];
const WAVE_XS = Array.from(new Set(WAVE_C.map((c) => c[0])));

export function CandleWord({ height = 22, className }: { height?: number; className?: string }) {
  const [s, setS] = useState({ p: 0, t: 0 });
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) { setS({ p: 1, t: 0 }); return; }
    let raf = 0; const t0 = performance.now();
    const loop = (now: number) => { const e = (now - t0) / 1000; setS({ p: Math.min(1, e / 1.9), t: e }); raf = requestAnimationFrame(loop); };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, []);
  const n = WAVE_XS.length, WK = 1.6, PAD = 1;
  const vbH = 32 + WK * 2 + PAD * 2, vbW = WAVE_W + WAVE_BW;
  return (
    <svg height={height} width={(height * vbW) / vbH} viewBox={`0 ${-WK - PAD} ${vbW} ${vbH}`} aria-hidden="true" className={className} style={{ overflow: "visible" }}>
      {WAVE_C.map(([x, t, b, up], i) => {
        const col = WAVE_XS.indexOf(x);
        let k = Math.min(1, Math.max(0, (s.p * (n + 8) - col) / 8)); k = 1 - (1 - k) ** 3;
        if (k <= 0) return null;
        const ride = s.p >= 1 ? Math.sin(s.t * 2.2 - col * 0.32) * 0.9 : 0;
        const mid = (t + b) / 2, top = mid - (mid - t) * k + ride, bot = mid + (b - mid) * k + ride;
        const c = up ? UP : DN, cx = x + WAVE_BW / 2;
        return (
          <g key={i} opacity={Math.min(1, k * 1.4)}>
            <line x1={cx} x2={cx} y1={top - WK * k} y2={bot + WK * k} stroke={c} strokeWidth="0.5" />
            <rect x={x} y={top} width={WAVE_BW} height={Math.max(0.3, bot - top)} rx="0.2" fill={c} />
          </g>
        );
      })}
    </svg>
  );
}

export function Logo({ href = "/", tone }: { href?: string; tone?: "light" }) {
  const light = tone === "light";
  return (
    <Link href={href} className={`inline-flex items-center gap-[0.55rem] ${light ? "text-white" : "text-fg"}`} aria-label="TradingWave home">
      <span className="font-display text-[17px] font-bold uppercase leading-none !tracking-[0.1em] sm:text-[23px]">Trading</span>
      <CandleWord height={21} className="h-[15.5px] w-auto sm:h-[21px]" />
    </Link>
  );
}
