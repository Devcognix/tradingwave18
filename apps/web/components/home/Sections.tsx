"use client";
import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { motion } from "framer-motion";
import { ARTICLES } from "@/lib/learn";
import { fmtPct, STATE_LABEL, useMarketFetch, type MoversResponse, type NewsResponse } from "@/lib/market";
import { useSessions } from "@/components/market/Sessions";
import { StatusBadge } from "@/components/market/Status";
import { EASE, SectionHead, SplitReveal, reveal } from "./Kinetic";


export function Section({ id, children, className = "" }: { id?: string; children: React.ReactNode; className?: string }) {
  return <section id={id} className={`relative scroll-mt-24 py-20 md:py-28 ${className}`}><div className="mx-auto max-w-[1440px] px-5 md:px-8">{children}</div></section>;
}

/* ---------------------------------------------------------------- Manifesto */
const PIPE = ["Create", "Backtest", "Analyse", "Paper trade", "Connect", "Monitor"];
export function Manifesto() {
  return (
    <section className="relative py-24 md:py-32">
      <div className="mx-auto max-w-[1440px] px-5 md:px-8">
        <div className="eyebrow"><span className="text-gold">01</span><span className="mx-2 opacity-40">/</span>Introduction</div>
        <SplitReveal as="p" stagger={0.022} className="mt-8 block max-w-[62rem] font-display text-[1.7rem] font-normal leading-[1.22] tracking-[-0.02em] text-fg md:text-[2.55rem]"
          text="TradingWave brings Indian and world markets onto one quiet board, signs every price with its *source*, and gives you the instruments to test an idea before a single rupee is at risk." />
        <div className="mt-14 grid gap-10 md:grid-cols-[1fr_1fr] md:gap-16">
          <motion.p {...reveal} className="max-w-lg text-[1rem] leading-relaxed text-muted">Prices come through a scheduled pipeline with a chain of fallback sources, each answer recorded. Strategies run on the same bars, with brokerage, STT, GST, stamp duty and slippage priced in. Nothing is decorated, and nothing is invented.</motion.p>
          <motion.ol {...reveal} transition={{ ...reveal.transition, delay: 0.15 }} className="grid grid-cols-2 gap-x-6 gap-y-4 sm:grid-cols-3">
            {PIPE.map((p, i) => (
              <li key={p} className="border-t border-line pt-3">
                <div className="font-mono text-[11px] text-gold">{String(i + 1).padStart(2, "0")}</div>
                <div className="mt-1 font-display text-[15px] font-medium">{p}</div>
              </li>
            ))}
          </motion.ol>
        </div>
      </div>
    </section>
  );
}

/* ---------------------------------------------------------------- Insights */
function FactCards() {
  const movers = useMarketFetch<MoversResponse>("/market/movers?market=nse&kind=gainers&limit=1", 120000);
  const losers = useMarketFetch<MoversResponse>("/market/movers?market=nse&kind=losers&limit=1", 120000);
  const news = useMarketFetch<NewsResponse>("/news?tags=economy&limit=1", 600000);
  const sess = useSessions();
  const open = (sess.data?.exchanges ?? []).filter((s) => s.mode === "regular" && s.state === "open");
  const total = (sess.data?.exchanges ?? []).filter((s) => s.mode === "regular").length;
  const g = movers.data?.rows[0], l = losers.data?.rows[0], n = news.data?.items[0];
  const facts = [
    { k: "Exchanges open now", v: sess.data ? `${open.length} of ${total}` : null, d: sess.data ? (open.map((s) => s.id).join(", ") || "None of the tracked exchanges is in its regular session") : null, s: "Exchange published hours" },
    { k: "Top NIFTY 50 gainer", v: g ? `${g.symbol} ${fmtPct(g.change_pct)}` : movers.data ? "—" : null, d: movers.data ? (g ? `${g.name} · vs previous close` : movers.data.note) : null, s: movers.data?.source ?? "Yahoo Finance → CNBC" },
    { k: "Top NIFTY 50 decliner", v: l ? `${l.symbol} ${fmtPct(l.change_pct)}` : losers.data ? "—" : null, d: losers.data ? (l ? `${l.name} · vs previous close` : losers.data.note) : null, s: losers.data?.source ?? "Yahoo Finance → CNBC" },
    { k: "Latest economy headline", v: n ? n.source : null, d: n ? n.title : null, s: n ? new Date(n.published_at * 1000).toLocaleString("en-IN", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit", hour12: false, timeZone: "Asia/Kolkata" }) + " IST" : "Publisher RSS", href: n?.url },
  ];
  return (
    <div className="grid sm:grid-cols-2 [&>*]:border-line max-sm:divide-y sm:[&>*:nth-child(-n+2)]:border-b sm:[&>*:nth-child(odd)]:border-r">
      {facts.map((f) => (
        <div key={f.k} className="p-4">
          <div className="text-[13px] text-subtle">{f.k}</div>
          <div className="num mt-1.5 min-h-[1.75rem] text-lg font-semibold">{f.v ?? <span className="inline-block h-5 w-32 animate-pulse rounded-sm bg-raised" />}</div>
          <p className="mt-1 line-clamp-2 min-h-[2rem] text-xs text-muted">{f.href ? <a href={f.href} target="_blank" rel="noopener noreferrer" className="hover:text-fg hover:underline">{f.d}</a> : f.d}</p>
          <div className="mt-2 text-[11px] text-subtle">Source: {f.s}</div>
        </div>
      ))}
    </div>
  );
}

export function Insights() {
  const movers = useMarketFetch<MoversResponse>("/market/movers?market=nse&kind=gainers&limit=1", 120000);
  const picks = ["backtesting-pitfalls", "options-basics", "position-sizing", "reading-rsi"].map((s) => ARTICLES.find((a) => a.slug === s)!);
  return (
    <Section id="insights">
      <SectionHead index="07" eyebrow="Facts and education" title="What the data says today, and *how to read it.*"
        sub="Facts on the left are computed from the same feeds as the board above. The articles explain concepts. We do not publish buy or sell calls."
        action={<Link href="/learn" className="btn-ghost h-9 shrink-0">All articles <ArrowRight size={14} /></Link>} />
      <div className="mt-8 grid gap-6 lg:grid-cols-[1.15fr_1fr]">
        <div className="rounded-md border border-line bg-surface">
          <div className="flex items-center justify-between border-b border-line px-4 py-2.5">
            <h3 className="text-[13px] font-semibold">Today in the data</h3>
            {movers.data ? <StatusBadge status={movers.data.status} /> : null}
          </div>
          <FactCards />
        </div>
        <div className="flex flex-col gap-6">
          <div className="rounded-md border border-line bg-surface">
            <div className="border-b border-line px-4 py-2.5"><h3 className="text-[13px] font-semibold">Learning articles</h3></div>
            <ul className="divide-y divide-line">
              {picks.map((a) => (
                <li key={a.slug}>
                  <Link href={`/learn/${a.slug}`} className="group flex items-baseline justify-between gap-4 px-4 py-3 hover:bg-raised">
                    <span className="font-medium leading-snug group-hover:text-accent">{a.title}</span>
                    <span className="shrink-0 text-[12px] text-subtle">{a.category} · {a.minutes} min</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div className="rounded-md border border-dashed border-line px-4 py-3.5">
            <h3 className="text-[13px] font-semibold">Research and recommendations</h3>
            <p className="mt-1.5 text-sm leading-relaxed text-muted">TradingWave does not publish buy or sell calls, price targets or daily outlooks. If research appears here, it will come from SEBI-registered research analysts and carry their registration details.</p>
          </div>
        </div>
      </div>
    </Section>
  );
}

/* ---------------------------------------------------------------- Platform intro */
const TOOLS: { href: string; name: string; what: string; status: string }[] = [
  { href: "/platform/strategy-builder", name: "Strategy builder", what: "Entry and exit rules as blocks, plain English or JSON. Each save is a new version that a validator checks before it can run.", status: "Available" },
  { href: "/platform/ai-strategy", name: "WaveAI drafts", what: "Describe an idea; WaveAI writes the rules, lists its assumptions and waits for you to confirm. It cannot place orders.", status: "Available" },
  { href: "/platform/backtesting", name: "Backtesting", what: "Replays a strategy version bar by bar on real historical data, with brokerage, STT, GST, stamp duty and slippage. Same inputs, same result.", status: "Available" },
  { href: "/platform/paper-trading", name: "Paper trading", what: "Run a strategy in a virtual account at delayed market prices and track orders, positions and P&L. Nothing is sent to a broker.", status: "Available" },
  { href: "/platform/brokers", name: "Broker link", what: "Connect Angel One SmartAPI to view funds, positions, holdings and order history next to your strategies.", status: "Read-only" },
  { href: "/platform/risk-management", name: "Risk controls", what: "Stops, targets and trailing exits in every strategy, risk-based sizing, TOTP sign-in and a hash-chained audit log.", status: "Available" },
];

export function PlatformIntro() {
  return (
    <Section id="platform">
      <SectionHead index="08" eyebrow="Platform" title="Write a rule. Test it. *Then* practise it."
        sub="The tools behind the market pages. Live order placement stays switched off until the SEBI retail-algo review, exchange approval and broker empanelment are complete."
        action={<Link href="/platform" className="btn-ghost h-9 shrink-0">Platform overview <ArrowRight size={14} /></Link>} />
      <div className="mt-12 border-b border-line">
        <ul>
          {TOOLS.map((t, i) => (
            <motion.li key={t.href} {...reveal} transition={{ ...reveal.transition, delay: i * 0.05 }} className="border-t border-line">
              <Link href={t.href} className="group relative grid gap-2 overflow-hidden py-7 md:grid-cols-[4rem_16rem_1fr_8rem_2rem] md:items-baseline md:gap-6">
                <span aria-hidden="true" className="absolute inset-0 -z-10 origin-bottom scale-y-0 bg-raised transition-transform duration-700 ease-[cubic-bezier(.22,1,.36,1)] group-hover:scale-y-100" />
                <span className="font-mono text-[12px] text-gold md:pl-2">{String(i + 1).padStart(2, "0")}</span>
                <span className="font-display text-[1.35rem] font-medium tracking-[-0.02em] transition-transform duration-700 ease-[cubic-bezier(.22,1,.36,1)] group-hover:translate-x-2">{t.name}</span>
                <span className="max-w-xl text-[14.5px] leading-relaxed text-muted">{t.what}</span>
                <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-subtle md:text-right">{t.status}</span>
                <ArrowUpRight size={18} className="hidden self-center text-subtle transition-all duration-500 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-gold md:block" />
              </Link>
            </motion.li>
          ))}
          <li className="grid gap-2 border-t border-line py-7 md:grid-cols-[4rem_16rem_1fr_8rem_2rem] md:items-baseline md:gap-6">
            <span className="font-mono text-[12px] text-subtle md:pl-2">07</span>
            <span className="font-display text-[1.35rem] font-medium tracking-[-0.02em]">Live order placement</span>
            <span className="text-sm leading-relaxed text-muted">No API route places orders today. It will be enabled only after regulatory and broker approval.</span>
            <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-warn md:text-right">Locked</span>
            <span />
          </li>
        </ul>
      </div>
    </Section>
  );
}

/* ---------------------------------------------------------------- How it is built */
const WHY: [string, string][] = [
  ["Data with provenance", "A scheduled pipeline fetches each instrument through a chain of free sources and records which one answered. Every price shows its source, status and update time."],
  ["Reproducible tests", "Backtests store their inputs and a result hash, and indicators are tested to use only bars up to their own. Indian charge schedules are versioned."],
  ["Account security", "TOTP two-factor sign-in, role-based access, broker credentials encrypted with AES-256-GCM, and an append-only audit log."],
];

export function WhyTradingWave() {
  return (
    <Section id="why">
      <SectionHead index="09" eyebrow="How it is built" title="Checks you can *verify.*" />
      <div className="mt-12 grid gap-5 md:grid-cols-3">
        {WHY.map(([t, d], i) => (
          <motion.div key={t} {...reveal} transition={{ ...reveal.transition, delay: i * 0.1 }} className="card-lux p-8">
            <div className="font-mono text-[11px] text-gold">{String(i + 1).padStart(2, "0")}</div>
            <h3 className="mt-10 font-display text-[1.3rem] font-medium tracking-[-0.02em]">{t}</h3>
            <p className="mt-3 text-[14.5px] leading-relaxed text-muted">{d}</p>
          </motion.div>
        ))}
      </div>
      <p className="mt-4 text-[13px] text-subtle">Backtests and paper trading are simulations and do not guarantee future results. <Link href="/data-sources" className="text-accent hover:underline">See every data source and its current status</Link>.</p>
    </Section>
  );
}

/* ---------------------------------------------------------------- CTA */
export function FinalCta() {
  const base = process.env.NEXT_PUBLIC_BASE_PATH || "";
  return (
    <section className="grain relative overflow-hidden bg-navy text-white [--gold:217_183_126]">
      <img src={`${base}/hero-tower-960.webp`} alt="" aria-hidden="true" className="absolute inset-0 h-full w-full object-cover opacity-25" loading="lazy" />
      <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-r from-[#050F1F] via-[#050F1F]/90 to-[#050F1F]/60" />
      <div className="relative mx-auto flex max-w-[1440px] flex-col gap-10 px-5 py-28 md:px-8 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-3xl">
          <div className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#D9B77E]">10 / Begin</div>
          <SplitReveal as="h2" className="mt-6 block font-display text-[2.4rem] font-medium leading-[1.04] tracking-[-0.035em] md:text-[4rem]" text="Begin with a *free* account." />
          <motion.p {...reveal} className="mt-5 max-w-xl text-[1rem] leading-relaxed text-white/65">Market pages, the backtest lab, paper trading and WaveAI. No card required; two-factor sign-in available.</motion.p>
        </div>
        <motion.div initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 1, ease: EASE, delay: 0.3 }} className="flex shrink-0 flex-wrap gap-3">
          <Link href="/signup" className="btn-gold h-12 px-6">Create a free account <ArrowRight size={15} /></Link>
          <Link href="/pricing" className="btn-outline-light h-12 px-6">See pricing</Link>
        </motion.div>
      </div>
    </section>
  );
}

export { STATE_LABEL };
