import IllustrationSvg from "./IllustrationSvg";

/** Tomato pincushion with three pins. */
export default function PincushionIcon({ className }: { className?: string }) {
  return (
    <IllustrationSvg className={className}>
      <path d="M24 34 L16 11 M32 32 L33 7 M40 34 L49 12" strokeWidth={2} />
      <circle cx="16" cy="11" r="4" className="fill-ok" />
      <circle cx="33" cy="7" r="4" className="fill-[var(--grain)]" />
      <circle cx="49" cy="12" r="4" className="fill-warn" />
      <ellipse cx="32" cy="43" rx="23" ry="15" className="fill-accent" />
      <path d="M32 29 V57 M19 32 C24 40 24 48 19 54 M45 32 C40 40 40 48 45 54" strokeWidth={1.5} opacity={0.45} />
      <path d="M25 29 L32 33 L39 29 L36 35 L28 35 Z" className="fill-ok" strokeWidth={2} />
    </IllustrationSvg>
  );
}
