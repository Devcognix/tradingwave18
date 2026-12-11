"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, ChevronDown, Menu, X } from "lucide-react";
import { Logo } from "@/components/Logo";
import { ThemeToggle } from "@/components/ThemeToggle";
import { useAuth } from "@/lib/auth";
import { cn } from "@/lib/format";
import { FOOTER, MARKET_LINKS, PLATFORM_LINKS, PRIMARY_NAV } from "@/components/site/nav";
import { ConsentBanner } from "@/components/site/Consent";
import { FeedPill } from "@/components/market/FeedPill";
import { SmoothScroll } from "@/components/site/SmoothScroll";

type MenuKey = "markets" | "platform" | null;

function MegaMenu({ which, onClose }: { which: "markets" | "platform"; onClose: () => void }) {
  const links = which === "markets" ? MARKET_LINKS : PLATFORM_LINKS;
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.12 }}
      className="absolute left-1/2 top-full z-50 mt-1 w-[min(92vw,600px)] -translate-x-1/2 rounded-md border border-line bg-surface p-1.5 shadow-glass">
      <ul className="grid gap-1 sm:grid-cols-2">
        {links.map((l) => (
          <li key={l.href}>
            <Link href={l.href} onClick={onClose} className="block rounded-[4px] px-3 py-2.5 transition-colors hover:bg-raised">
              <span className="block text-sm font-medium text-fg">{l.label}</span><span className="mt-0.5 block text-xs text-subtle">{l.desc}</span>
            </Link>
          </li>
        ))}
      </ul>
      <div className="mt-1 flex items-center justify-between border-t border-line px-3 pb-1 pt-2.5 text-xs text-muted">
        {which === "markets" ? <>Live, delayed, market-closed and stale data are always labelled.<Link href="/news" onClick={onClose} className="inline-flex items-center gap-1 text-accent">Market news <ArrowRight size={12} /></Link></>
          : <>Algo platform available after sign-up.<Link href="/pricing" onClick={onClose} className="inline-flex items-center gap-1 text-accent">Pricing <ArrowRight size={12} /></Link></>}
      </div>
    </motion.div>
  );
}

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const [menu, setMenu] = useState<MenuKey>(null);
  const [scrolled, setScrolled] = useState(false);
  const { status } = useAuth();
  const pathname = usePathname() || "/";
  const authed = status === "authed" || status === "offline";
  const closeT = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 24);
    on(); window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  useEffect(() => { setOpen(false); setMenu(null); }, [pathname]);
  useEffect(() => {
    const k = (e: KeyboardEvent) => { if (e.key === "Escape") { setMenu(null); setOpen(false); } };
    window.addEventListener("keydown", k); return () => window.removeEventListener("keydown", k);
  }, []);
  const enter = (m: MenuKey) => { if (closeT.current) clearTimeout(closeT.current); setMenu(m); };
  const leave = () => { closeT.current = setTimeout(() => setMenu(null), 140); };
  const active = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));
  const overlay = pathname === "/" && !scrolled && !open && !menu;

  return (
    <header className={cn("sticky top-0 z-40 border-b transition-[background-color,border-color,color,backdrop-filter] duration-500",
      overlay ? "border-white/10 bg-transparent text-white [&_.text-muted]:text-white/70 [&_.text-fg]:text-white [&_.btn-ghost]:border-white/25 [&_.btn-ghost]:text-white" : "border-line bg-bg/85 text-fg backdrop-blur-xl backdrop-saturate-150")}>
      <SmoothScroll />
      <div className="mx-auto flex h-[4.5rem] max-w-[1440px] items-center justify-between gap-4 px-5 md:px-8">
        <Logo tone={overlay ? "light" : undefined} />
        <nav aria-label="Primary" className="hidden items-center lg:flex">
          {PRIMARY_NAV.map((n) => (
            <div key={n.href} className={cn("relative", n.wide && "hidden min-[1380px]:block")} onMouseEnter={() => n.menu && enter(n.menu)} onMouseLeave={() => n.menu && leave()}>
              {n.menu ? (
                <button aria-expanded={menu === n.menu} aria-haspopup="true" onClick={() => setMenu(menu === n.menu ? null : n.menu!)}
                  className={cn("group relative flex items-center gap-1 whitespace-nowrap rounded-[4px] px-2 py-2 text-[13px] font-medium transition-colors min-[1560px]:px-2.5", active(n.href) || menu === n.menu ? "text-fg" : "text-muted hover:text-fg")}>
                  {n.label} <ChevronDown size={13} className={cn("transition", menu === n.menu && "rotate-180")} />
                </button>
              ) : (
                <Link href={n.href} className={cn("group relative block whitespace-nowrap rounded-[4px] px-2 py-2 text-[13px] font-medium transition-colors min-[1560px]:px-2.5", active(n.href) ? "text-fg" : "text-muted hover:text-fg")}>
                  {n.label}
                  <span className={cn("absolute inset-x-2 -bottom-[21px] h-px bg-current", active(n.href) ? "block" : "hidden")} />
                </Link>
              )}
              <AnimatePresence>{n.menu && menu === n.menu && <MegaMenu which={n.menu} onClose={() => setMenu(null)} />}</AnimatePresence>
            </div>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          <FeedPill compactUntil="min-[1600px]" className="hidden min-[360px]:inline-flex" />
          <ThemeToggle />
          {authed ? (
            <Link href="/app" className="btn-primary hidden h-9 whitespace-nowrap sm:inline-flex">Open dashboard <ArrowRight size={14} /></Link>
          ) : (
            <>
              <Link href="/login" className={cn("btn hidden h-9 whitespace-nowrap sm:inline-flex", overlay ? "text-white/80 hover:text-white" : "text-muted hover:text-fg")}>Sign in</Link>
              <Link href="/signup" className={cn("hidden h-9 whitespace-nowrap sm:inline-flex", overlay ? "btn-light" : "btn-primary")}>Sign up</Link>
            </>
          )}
          <button className={cn("btn-ghost h-9 w-9 !p-0 lg:hidden", overlay && "border-white/25 text-white hover:bg-white/10")} aria-label={open ? "Close menu" : "Open menu"} aria-expanded={open} aria-controls="mobile-nav" onClick={() => setOpen(!open)}>
            {open ? <X size={16} /> : <Menu size={16} />}
          </button>
        </div>
      </div>
      <AnimatePresence>
        {open && (
          <motion.nav id="mobile-nav" aria-label="Mobile" initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.25 }}
            className="overflow-hidden border-t border-line bg-bg lg:hidden">
            <div data-lenis-prevent className="max-h-[calc(100vh-4.5rem)] overflow-y-auto px-5 py-4">
              <div className="mb-2 text-[13px] font-semibold">Markets</div>
              <ul className="grid grid-cols-2 gap-1">
                {MARKET_LINKS.map((l) => <li key={l.href}><Link href={l.href} className="block rounded-[4px] px-2 py-2 text-sm hover:bg-raised">{l.label}</Link></li>)}
              </ul>
              <div className="mb-2 mt-4 text-[13px] font-semibold">Platform</div>
              <ul className="grid grid-cols-2 gap-1">
                {[{ href: "/platform", label: "Platform overview" }, ...PLATFORM_LINKS, { href: "/pricing", label: "Pricing" }].map((l) => <li key={l.href}><Link href={l.href} className="block rounded-lg px-2 py-2 text-sm hover:bg-raised">{l.label}</Link></li>)}
              </ul>
              <ul className="mt-4 flex flex-wrap gap-1 border-t border-line/60 pt-3">
                {[["/", "Home"], ["/news", "News"], ["/about", "About"], ["/contact", "Contact"]].map(([h, l]) => <li key={h}><Link href={h} className="block rounded-lg px-2 py-2 text-sm text-muted hover:bg-raised">{l}</Link></li>)}
              </ul>
              <div className="mt-4 flex gap-2">
                {authed ? <Link href="/app" className="btn-primary h-11 flex-1">Open dashboard</Link> : <>
                  <Link href="/login" className="btn-ghost h-11 flex-1">Sign in</Link>
                  <Link href="/signup" className="btn-primary h-11 flex-1">Sign up</Link></>}
              </div>
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="dark relative overflow-hidden border-t border-line bg-bg text-fg">
      <div aria-hidden="true" className="rule-gold" />
      <div className="mx-auto max-w-[1440px] px-5 pb-12 pt-20 md:px-8">
        <div className="grid gap-14 lg:grid-cols-[1.3fr_3fr]">
          <div>
            <Logo />
            <p className="mt-6 max-w-xs font-display text-[1.25rem] leading-snug tracking-[-0.015em] text-fg">Market data with provenance. <span className="text-subtle">Trading with discipline.</span></p>
            <div className="mt-8">
              <div className="eyebrow mb-1.5">Desk</div>
              <a href="tel:+919019088160" className="num link-u text-sm text-fg">+91 901 908 8160</a>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 lg:grid-cols-5">
            {FOOTER.map((col) => (
              <div key={col.title}>
                <div className="eyebrow mb-4">{col.title}</div>
                <ul className="space-y-2.5 text-sm text-muted">
                  {col.links.map(([l, href]) => <li key={href}><Link href={href} className="link-u transition-colors hover:text-fg">{l}</Link></li>)}
                </ul>
              </div>
            ))}
          </div>
        </div>
        <div aria-hidden="true" className="mt-20 select-none overflow-hidden">
          <div className="whitespace-nowrap font-display text-[11.5vw] font-semibold uppercase leading-[0.8] tracking-[0.04em] text-fg/[0.05] lg:text-[10.6rem]">TradingWave</div>
        </div>
      </div>
      <div className="border-t border-line">
        <div className="mx-auto flex max-w-[1440px] flex-col gap-3 px-5 py-6 text-xs leading-relaxed text-subtle md:flex-row md:justify-between md:px-8">
          <p>© {new Date().getFullYear()} TradingWave. All rights reserved. Market data is shown with its source, status and time; it is not an offer or advice. Trading in securities and derivatives involves risk of loss.</p>
          <p className="shrink-0">Live trading is subject to eligibility, regulatory and broker approval.</p>
        </div>
      </div>
      <ConsentBanner />
    </footer>
  );
}
