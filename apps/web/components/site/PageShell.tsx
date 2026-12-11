import { SiteFooter, SiteHeader } from "@/components/marketing/SiteChrome";
import { SplitReveal } from "@/components/home/Kinetic";

export function PageShell({ children }: { children: React.ReactNode }) {
  return (<><SiteHeader /><main id="main">{children}</main><SiteFooter /></>);
}

/** Page title block: section name as a quiet breadcrumb, one plain headline, one paragraph of what the page shows. */
export function PageHero({ eyebrow, title, sub, children }: { eyebrow: string; title: string; sub?: string; children?: React.ReactNode }) {
  return (
    <section className="relative border-b border-line">
      <div className="mx-auto max-w-[1440px] px-5 pb-12 pt-16 md:px-8 md:pb-16 md:pt-24">
        <div className="flex items-center gap-4"><span className="eyebrow text-gold">{eyebrow}</span><span className="h-px w-16 bg-gold/50" /></div>
        <SplitReveal as="h1" immediate delay={0.1} stagger={0.035} text={title} className="mt-6 block max-w-5xl font-display text-[2.2rem] font-medium leading-[1.06] tracking-[-0.032em] md:text-[3.5rem]" />
        {sub && <p className="mt-6 max-w-3xl animate-fade-up text-[1rem] leading-relaxed text-muted [animation-delay:.5s] md:text-[1.06rem]">{sub}</p>}
        {children && <div className="mt-8 animate-fade-up [animation-delay:.7s]">{children}</div>}
      </div>
    </section>
  );
}

export function Block({ eyebrow, title, sub, children, id }: { eyebrow?: string; title: string; sub?: string; children: React.ReactNode; id?: string }) {
  return (
    <section id={id} className="scroll-mt-24 border-b border-line py-14 md:py-20">
      <div className="mx-auto max-w-[1440px] px-5 md:px-8">
        {eyebrow && <div className="eyebrow">{eyebrow}</div>}
        <SplitReveal as="h2" stagger={0.03} text={title} className="mt-3 block font-display text-[1.6rem] font-medium leading-[1.12] tracking-[-0.025em] md:text-[2.1rem]" />
        {sub && <p className="mt-3 max-w-3xl text-[0.95rem] leading-relaxed text-muted">{sub}</p>}
        <div className="mt-8">{children}</div>
      </div>
    </section>
  );
}
