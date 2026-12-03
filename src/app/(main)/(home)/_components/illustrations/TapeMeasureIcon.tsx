import IllustrationSvg from "./IllustrationSvg";

/** Retractable tape measure with the tape pulled out. */
export default function TapeMeasureIcon({ className }: { className?: string }) {
  return (
    <IllustrationSvg className={className}>
      <path d="M24 38 H58 V48 H24 Z" className="fill-[var(--piece-4)]" />
      <path d="M40 38 V42 M44 38 V44 M48 38 V42 M52 38 V44" strokeWidth={1.5} />
      <rect x="56" y="36" width="5" height="14" rx="1.5" className="fill-accent" />
      <circle cx="22" cy="28" r="16" className="fill-[var(--piece-1)]" />
      <circle cx="22" cy="28" r="6" className="fill-surface" />
      <path d="M22 12 V16 M38 28 H34 M22 44 V40 M6 28 H10" strokeWidth={2} />
    </IllustrationSvg>
  );
}
