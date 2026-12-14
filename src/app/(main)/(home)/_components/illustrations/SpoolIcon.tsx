import IllustrationSvg from "./IllustrationSvg";

/** Thread spool with a loose end. */
export default function SpoolIcon({ className }: { className?: string }) {
  return (
    <IllustrationSvg className={className}>
      <path d="M46 30 C56 32 59 44 51 50 C45 55 50 60 58 58" className="stroke-accent" />
      <rect x="18" y="16" width="28" height="32" className="fill-accent" />
      <path d="M19 23 L45 21 M19 30 L45 28 M19 37 L45 35 M19 44 L45 42" className="stroke-surface" strokeWidth={1.5} opacity={0.6} />
      <rect x="12" y="9" width="40" height="8" rx="3" className="fill-[var(--piece-4)]" />
      <rect x="12" y="47" width="40" height="8" rx="3" className="fill-[var(--piece-4)]" />
    </IllustrationSvg>
  );
}
