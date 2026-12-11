"use client";
import { Fragment, useEffect, useRef, useState } from "react";
import { motion, useInView, useReducedMotion } from "framer-motion";
import { cn } from "@/lib/format";

export const EASE = [0.22, 1, 0.36, 1] as const;

export const reveal = {
  initial: { opacity: 0, y: 14 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: "-80px" },
  transition: { duration: 0.9, ease: EASE },
} as const;

/** Text that rises word by word out of its own line, like a title card. `*word*` renders in the serif italic accent. */
export function SplitReveal({ text, className, delay = 0, stagger = 0.045, as = "span", immediate = false }:
  { text: string; className?: string; delay?: number; stagger?: number; as?: "span" | "h1" | "h2" | "h3" | "p"; immediate?: boolean }) {
  const ref = useRef<HTMLElement>(null);
  const inView = useInView(ref, { once: true, margin: "-60px" });
  const reduce = useReducedMotion();
  const show = immediate || inView;
  const tokens = text.split(/(\s+)/);
  let i = 0;
  let luxOn = false;
  const Tag = as as "span";
  return (
    <Tag ref={ref as React.Ref<HTMLSpanElement>} className={className} aria-label={text.replace(/\*/g, "")}>
      {tokens.map((t, k) => {
        if (/^\s+$/.test(t)) return <Fragment key={k}> </Fragment>;
        if (t.startsWith("*")) luxOn = true;
        const lux = luxOn;
        if (/\*[.,!?]?$/.test(t)) luxOn = false;
        const word = t.replace(/\*/g, "");
        const idx = i++;
        return (
          <span key={k} aria-hidden="true" className="inline-block overflow-hidden pb-[0.12em] -mb-[0.12em] align-bottom">
            <motion.span className={cn("inline-block will-change-transform", lux && "lux pr-[0.04em]")}
              initial={reduce ? false : { y: "108%", rotate: 2.5 }}
              animate={show ? { y: "0%", rotate: 0 } : undefined}
              transition={{ duration: 1.05, ease: EASE, delay: delay + idx * stagger }}>
              {word}
            </motion.span>
          </span>
        );
      })}
    </Tag>
  );
}

/** Numbers that count up once, when they first scroll into view. */
export function CountUp({ to, decimals = 0, duration = 1.6, className, suffix = "" }: { to: number; decimals?: number; duration?: number; className?: string; suffix?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true });
  const [v, setV] = useState(0);
  useEffect(() => {
    if (!inView) return;
    let raf = 0; const t0 = performance.now();
    const step = (t: number) => {
      const p = Math.min(1, (t - t0) / (duration * 1000));
      setV(to * (1 - Math.pow(1 - p, 4)));
      if (p < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [inView, to, duration]);
  return <span ref={ref} className={cn("num", className)}>{v.toFixed(decimals)}{suffix ? <span className="ml-1 text-[0.45em] tracking-normal opacity-60">{suffix.trim()}</span> : null}</span>;
}

/** Section heading in the house style: a mono index and label over a hairline, a display title that rises word by
 *  word, and one paragraph. `*word*` in the title is set in the serif italic. */
export function SectionHead({ eyebrow, title, sub, align = "left", action, index }: { eyebrow: string; title: string; sub?: string; align?: "left" | "center"; action?: React.ReactNode; index?: string }) {
  return (
    <div>
      <div className="flex items-center gap-4">
        <span className="eyebrow whitespace-nowrap">{index ? <><span className="text-gold">{index}</span><span className="mx-2 opacity-40">/</span></> : null}{eyebrow}</span>
        <motion.span className="h-px flex-1 origin-left bg-line" initial={{ scaleX: 0 }} whileInView={{ scaleX: 1 }} viewport={{ once: true }} transition={{ duration: 1.4, ease: EASE }} />
      </div>
      <div className={cn("mt-6 flex flex-col gap-5 md:flex-row md:items-end md:justify-between", align === "center" && "md:flex-col md:items-start")}>
        <div className="max-w-3xl">
          <SplitReveal as="h2" text={title} className="block text-[1.85rem] font-medium leading-[1.08] tracking-[-0.03em] md:text-[2.6rem]" />
          {sub && <motion.p {...reveal} transition={{ ...reveal.transition, delay: 0.25 }} className="mt-4 max-w-2xl text-[0.98rem] leading-relaxed text-muted">{sub}</motion.p>}
        </div>
        {action && <motion.div {...reveal} transition={{ ...reveal.transition, delay: 0.35 }} className="shrink-0">{action}</motion.div>}
      </div>
    </div>
  );
}
