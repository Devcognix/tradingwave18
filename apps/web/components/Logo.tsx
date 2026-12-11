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

export function Logo({ href = "/", tone }: { href?: string; tone?: "light" }) {
  const light = tone === "light";
  return (
    <Link href={href} className={`inline-flex items-center gap-3 ${light ? "text-white" : "text-fg"}`} aria-label="TradingWave home">
      <LogoMark size={28} inverse={light} className="dark:hidden" />
      <LogoMark size={28} inverse className="hidden dark:block" />
      <Wordmark />
    </Link>
  );
}
