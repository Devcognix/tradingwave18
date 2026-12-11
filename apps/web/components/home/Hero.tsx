"use client";
import Link from "next/link";
import { memo } from "react";
import { motion } from "framer-motion";
import { HeroChart } from "./HeroChart";
import { CountUp, EASE, SplitReveal, reveal } from "@/components/home/Kinetic";
import { ArrowRight } from "lucide-react";
import { cn } from "@/lib/format";
import { fmtChange, fmtPct, fmtPrice, useMarketSubscription, useQuote } from "@/lib/market";
import { Ago, FlashNumber, StatusBadge } from "@/components/market/Status";
import { useSessions, SessionChip } from "@/components/market/Sessions";

const BOARD = ["NIFTY50", "SENSEX", "BANKNIFTY", "NIFTYFIN", "INDIAVIX", "USDINR", "GOLD", "BTCUSD"];
const NAMES: Record<string, string> = { NIFTY50: "NIFTY 50", SENSEX: "SENSEX", BANKNIFTY: "BANK NIFTY", NIFTYFIN: "FINNIFTY", INDIAVIX: "INDIA VIX", USDINR: "USD/INR", GOLD: "Gold", BTCUSD: "BTC/USD" };

const BoardRow = memo(function BoardRow({ id }: { id: string }) {
  const q = useQuote(id);
  const has = !!q && q.price !== null;
  const tone = !has ? "" : (q!.change ?? 0) > 0 ? "text-up" : (q!.change ?? 0) < 0 ? "text-down" : "text-muted";
  return (
    <tr className="border-t border-line first:border-t-0">
      <td className="py-2.5 pl-4 pr-2">
        <div className="text-[13px] font-medium text-fg">{q?.short ?? NAMES[id] ?? id}</div>
        <div className="truncate text-[11px] text-subtle sm:hidden">{q?.source ?? ""}</div>
      </td>
      <td className="px-2 py-2.5 text-right">
        {has ? <FlashNumber value={q!.price} text={fmtPrice(q!.price, q!.decimals)} className="text-[13px] font-medium" />
          : <span className="text-[12px] text-subtle">{q ? "Unavailable" : <span className="inline-block h-3.5 w-16 animate-pulse rounded-sm bg-raised align-middle" />}</span>}
      </td>
      <td className={cn("num hidden px-2 py-2.5 text-right text-[13px] md:table-cell", tone)}>{has ? fmtChange(q!.change, q!.decimals) : ""}</td>
      <td className={cn("num px-2 py-2.5 text-right text-[13px]", tone)}>{has ? fmtPct(q!.change_pct) : ""}</td>
      <td className="px-2 py-2.5">{q && <StatusBadge status={q.status} />}</td>
      <td className="hidden max-w-[220px] truncate py-2.5 pl-2 pr-4 text-[12px] text-subtle sm:table-cell" title={q?.source ?? undefined}>{q?.source ?? ""}</td>
    </tr>
  );
});

function MarketBoard() {
  useMarketSubscription(BOARD);
  const { data } = useSessions();
  const nifty = useQuote("NIFTY50");
  const ex = (data?.exchanges ?? []).filter((s) => ["NSE", "BSE", "NYSE", "LSE", "TSE", "HKEX", "CRYPTO"].includes(s.id));
  return (
    <div className="overflow-hidden rounded-[4px] border border-line bg-surface">
      <div className="flex items-center justify-between gap-3 border-b border-line px-5 py-3.5">
        <h2 className="flex items-center gap-2.5 font-display text-[15px] font-medium tracking-[-0.01em]"><span className="relative flex h-2 w-2"><span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-up opacity-60" /><span className="relative inline-flex h-2 w-2 rounded-full bg-up" /></span>Market board</h2>
        <div className="flex items-center gap-3 text-[12px] text-subtle">
          {nifty?.last_update ? <Ago ts={nifty.last_update} prefix="NIFTY updated " className="hidden sm:inline" /> : null}
          <Link href="/markets" className="inline-flex items-center gap-1 text-accent hover:underline">All markets <ArrowRight size={12} /></Link>
        </div>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[340px] text-left">
          <thead>
            <tr className="border-b border-line text-[12px] text-subtle">
              <th className="py-2 pl-4 pr-2 font-normal">Instrument</th>
              <th className="px-2 py-2 text-right font-normal">Last</th>
              <th className="hidden px-2 py-2 text-right font-normal md:table-cell">Change</th>
              <th className="px-2 py-2 text-right font-normal">%</th>
              <th className="px-2 py-2 font-normal">Status</th>
              <th className="hidden py-2 pl-2 pr-4 font-normal sm:table-cell">Source</th>
            </tr>
          </thead>
          <tbody>{BOARD.map((id) => <BoardRow key={id} id={id} />)}</tbody>
        </table>
      </div>
      <div className="flex flex-wrap items-center gap-1.5 border-t border-line px-4 py-2.5">
        <span className="mr-1 text-[12px] text-subtle">Sessions</span>
        {ex.length ? ex.map((s) => <SessionChip key={s.id} s={s} />) : Array.from({ length: 6 }).map((_, i) => <span key={i} className="h-5 w-20 animate-pulse rounded-[4px] bg-raised" />)}
      </div>
    </div>
  );
}

const FACTS: [string, string][] = [
  ["Indian markets", "NIFTY, SENSEX and all fifty NIFTY constituents, delayed, signed with source and time"],
  ["Crypto", "BTC, ETH, SOL and XRP streamed live from Coinbase, with Kraken in reserve"],
  ["Backtesting", "Rules replayed on real historical bars with Indian charges and slippage"],
  ["Paper trading", "Virtual capital at delayed market prices; no order ever reaches a broker"],
  ["Live orders", "Locked pending SEBI review and broker approval. Angel One links read-only"],
];

const STATS: { n: number; label: string; suffix?: string }[] = [
  { n: 88, label: "Instruments tracked" },
  { n: 50, label: "NIFTY constituents" },
  { n: 8, label: "Chart studies" },
  { n: 5, label: "Refresh during NSE hours", suffix: " min" },
];

export function Hero() {
  return (
    <>
      <section className="relative -mt-[4.5rem] overflow-hidden bg-navy text-white">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 opacity-[0.5] [background-image:linear-gradient(rgba(255,255,255,.035)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,.035)_1px,transparent_1px)] [background-size:88px_88px]" />
        <div className="relative mx-auto max-w-[1440px] px-5 pb-40 pt-36 md:px-8 lg:pb-48 lg:pt-44">
          <div className="grid grid-cols-1 gap-14 lg:grid-cols-[minmax(0,11fr)_minmax(0,13fr)] lg:gap-14">
            <div>
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 1, delay: 0.1 }}
                className="font-mono text-[11px] uppercase tracking-[0.2em] text-white/50">Indian &amp; global markets</motion.div>
              <h1 className="mt-7 font-display text-[2.6rem] font-medium leading-[1.03] tracking-[-0.035em] sm:text-[3.4rem] lg:text-[3.2rem] xl:text-[3.9rem] 2xl:text-[4.2rem]">
                <SplitReveal immediate delay={0.2} text="Precision market data." className="block" />
                <SplitReveal immediate delay={0.45} text="Disciplined trading." className="block text-[#8E9BB0]" />
              </h1>
              <motion.p initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1, ease: EASE, delay: 0.9 }}
                className="mt-7 max-w-md text-[1.02rem] leading-relaxed text-white/65">
                Indian and world markets with the source on every price. Test rules on real history, rehearse them with paper capital, and ask WaveAI about the same data.
              </motion.p>
              <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1, ease: EASE, delay: 1.05 }} className="mt-9 flex flex-wrap gap-3">
                <Link href="/markets" className="btn-light h-12 px-6">Open the markets <ArrowRight size={15} /></Link>
                <Link href="/signup" className="btn-outline-light h-12 px-6">Create a free account</Link>
              </motion.div>
            </div>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 1.2, delay: 0.3 }} className="min-w-0 lg:pt-2">
              <HeroChart />
            </motion.div>
          </div>
          <motion.dl initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 1.2, delay: 1.3 }}
            className="mt-16 grid grid-cols-2 gap-y-6 border-t border-white/10 pt-7 sm:grid-cols-4">
            {STATS.map((s) => (
              <div key={s.label} className="pr-4">
                <dt className="sr-only">{s.label}</dt>
                <dd className="font-display text-[2rem] font-medium leading-none tracking-[-0.03em] md:text-[2.4rem]"><CountUp to={s.n} suffix={s.suffix} /></dd>
                <dd className="mt-2 text-[12.5px] text-white/50">{s.label}</dd>
              </div>
            ))}
          </motion.dl>
        </div>
      </section>

      <section className="relative z-10 -mt-32 pb-6">
        <div className="mx-auto grid max-w-[1440px] gap-10 px-5 md:px-8 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:items-start lg:gap-14">
          <motion.div initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1.2, ease: EASE, delay: 0.9 }} className="shadow-[0_40px_80px_-40px_rgba(5,15,31,0.55)]">
            <MarketBoard />
          </motion.div>
          <div className="lg:pt-40">
            <div className="eyebrow"><span className="text-fg">00</span><span className="mx-2 opacity-40">/</span>At a glance</div>
            <dl className="mt-5 border-t border-line text-[13.5px]">
              {FACTS.map(([k, v], i) => (
                <motion.div key={k} {...reveal} transition={{ ...reveal.transition, delay: i * 0.07 }} className="grid grid-cols-[7.5rem_1fr] gap-4 border-b border-line py-3.5">
                  <dt className="font-medium text-fg">{k}</dt>
                  <dd className="leading-relaxed text-muted">{v}</dd>
                </motion.div>
              ))}
            </dl>
          </div>
        </div>
      </section>
    </>
  );
}
