"use client";
import { useEffect, useState } from "react";
import Lenis from "lenis";

/** Weighted, inertial page scrolling for the public pages, plus a brass reading-progress hairline. Skipped when the
 *  visitor prefers reduced motion; scroll containers marked data-lenis-prevent keep native scrolling. */
export function SmoothScroll() {
  const [p, setP] = useState(0);
  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let lenis: Lenis | null = null; let raf = 0;
    if (!reduce) {
      lenis = new Lenis({ lerp: 0.085, wheelMultiplier: 0.9, smoothWheel: true });
      const loop = (t: number) => { lenis!.raf(t); raf = requestAnimationFrame(loop); };
      raf = requestAnimationFrame(loop);
    }
    const on = () => { const h = document.documentElement.scrollHeight - window.innerHeight; setP(h > 0 ? window.scrollY / h : 0); };
    on(); window.addEventListener("scroll", on, { passive: true });
    return () => { cancelAnimationFrame(raf); lenis?.destroy(); window.removeEventListener("scroll", on); };
  }, []);
  return <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-[-1px] h-px origin-left bg-fg/60" style={{ transform: `scaleX(${p})` }} />;
}
