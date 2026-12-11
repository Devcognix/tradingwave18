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

const UP = "#22B573", DN = "#E5484D";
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

export function Logo({ href = "/", tone }: { href?: string; tone?: "light" }) {
  const light = tone === "light";
  return (
    <Link href={href} className={`inline-flex items-center gap-3 ${light ? "text-white" : "text-fg"}`} aria-label="TradingWave home">
      <CandleMark height={34} className="-my-1" />
      <Wordmark />
    </Link>
  );
}
