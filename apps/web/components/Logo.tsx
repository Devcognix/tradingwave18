import Link from "next/link";

/* The TradingWave mark: a Didone-cut W (thick downstrokes, hairline upstrokes) whose last hairline keeps rising to a
   brass point. Navy seal with a fine inner rule, like a hallmark. Drawn on a 64-unit grid. */
export function LogoMark({ size = 28, className }: { size?: number; className?: string }) {
  const id = "twmark";
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true" className={className}>
      <defs>
        <linearGradient id={`g${id}`} x1="0" y1="1" x2="1" y2="0">
          <stop offset="0" stopColor="#A9844F" /><stop offset=".5" stopColor="#EAD5A6" /><stop offset="1" stopColor="#BF9960" />
        </linearGradient>
      </defs>
      <rect width="64" height="64" rx="14" fill="#0B1B33" />
      <rect x="4" y="4" width="56" height="56" rx="10.5" fill="none" stroke="#C9A46A" strokeOpacity=".3" strokeWidth=".6" />
      <g fill={`url(#g${id})`}>
        <polygon points="11.5,18 18.3,18 25.2,44 22.4,47" />
        <polygon points="29.6,23.5 34.4,23.5 42.6,44 39.8,47" />
      </g>
      <g stroke={`url(#g${id})`} fill="none">
        <line x1="23.6" y1="45.6" x2="31.6" y2="24.6" strokeWidth="1.7" strokeLinecap="square" />
        <line x1="41.2" y1="45.6" x2="51.6" y2="17.2" strokeWidth="1.7" strokeLinecap="square" />
        <line x1="10.5" y1="18" x2="19.4" y2="18" strokeWidth="1" />
        <line x1="28.6" y1="23.5" x2="35.4" y2="23.5" strokeWidth="1" />
      </g>
      <polygon points="52.2,9.6 54.6,12.6 52.2,15.6 49.8,12.6" fill="#F2E2BC" />
    </svg>
  );
}

export function Wordmark({ className = "" }: { className?: string }) {
  return (
    <span className={`font-display leading-none ${className}`}>
      <span className="text-[15px] font-semibold uppercase tracking-[0.22em]">Trading</span><span className="font-serif text-[19px] italic tracking-[0.01em] text-gold">Wave</span>
    </span>
  );
}

export function Logo({ href = "/", tone }: { href?: string; tone?: "light" }) {
  return (
    <Link href={href} className={`group inline-flex items-center gap-2.5 ${tone === "light" ? "text-white" : "text-fg"}`} aria-label="TradingWave home">
      <LogoMark size={30} className="transition-transform duration-500 ease-out group-hover:-rotate-3" />
      <Wordmark />
    </Link>
  );
}
