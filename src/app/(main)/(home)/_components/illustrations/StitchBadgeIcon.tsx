import IllustrationSvg from "./IllustrationSvg";

/** Round badge with a stitched ring and a tick: "every seam checked". */
export default function StitchBadgeIcon({ className }: { className?: string }) {
  return (
    <IllustrationSvg className={className}>
      <circle cx="32" cy="32" r="25" className="fill-[var(--piece-3)]" />
      <circle cx="32" cy="32" r="19" strokeWidth={1.5} strokeDasharray="4 4" />
      <path d="M22 33 L29 40 L43 25" className="stroke-ok" strokeWidth={5} />
    </IllustrationSvg>
  );
}
