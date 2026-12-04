import IllustrationSvg from "./IllustrationSvg";

/** Printed pattern sheet with its 5 cm test square and a dashed cut line. */
export default function PatternPaperIcon({ className }: { className?: string }) {
  return (
    <IllustrationSvg className={className}>
      <path d="M13 6 H40 L52 18 V58 H13 Z" className="fill-surface" />
      <path d="M40 6 V18 H52" className="fill-[var(--piece-4)]" />
      <rect x="19" y="12" width="11" height="11" className="stroke-accent" strokeWidth={2.5} />
      <path d="M20 52 C20 40 28 33 46 31" strokeWidth={1.5} strokeDasharray="3 3" />
      <path d="M20 30 H32" strokeWidth={1.5} />
    </IllustrationSvg>
  );
}
