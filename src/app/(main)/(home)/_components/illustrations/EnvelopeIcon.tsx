import IllustrationSvg from "./IllustrationSvg";

/** Pattern envelope with a download arrow: "free export". */
export default function EnvelopeIcon({ className }: { className?: string }) {
  return (
    <IllustrationSvg className={className}>
      <rect x="8" y="20" width="48" height="34" rx="3" className="fill-[var(--piece-4)]" />
      <path d="M8 23 L32 40 L56 23" />
      <path d="M32 4 V24 M24.5 16.5 L32 24 L39.5 16.5" className="stroke-accent" strokeWidth={4} />
    </IllustrationSvg>
  );
}
