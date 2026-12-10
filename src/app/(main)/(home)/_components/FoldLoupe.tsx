type FoldLoupeProps = {
  neckRing: string;
  /** Point A on the stage, in px. */
  anchor: { x: number; y: number };
  /** Loupe centre and radius on the stage, in px. */
  centre: { x: number; y: number };
  radius: number;
  opacity: number;
  label: string;
};

/**
 * Magnifier on point A, where the centre fold and the shoulder fold cross and the draft begins (docs/drafting/deel.md
 * §2 step 1): the neck opening at about 6× with both fold lines.
 */
export default function FoldLoupe({ neckRing, anchor, centre, radius, opacity, label }: FoldLoupeProps) {
  const angle = Math.atan2(anchor.y - centre.y, anchor.x - centre.x);
  const edge = { x: centre.x + Math.cos(angle) * radius, y: centre.y + Math.sin(angle) * radius };
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 transition-opacity duration-500" style={{ opacity }}>
      <svg className="absolute inset-0 h-full w-full overflow-visible">
        <line x1={edge.x} y1={edge.y} x2={anchor.x} y2={anchor.y} stroke="var(--gold)" strokeWidth={1} />
        <circle cx={anchor.x} cy={anchor.y} r={6} fill="none" stroke="var(--gold)" />
      </svg>
      <svg
        viewBox="-75 -70 150 150"
        className="absolute rounded-full border border-gold bg-paper-2"
        style={{ left: centre.x - radius, top: centre.y - radius, width: radius * 2, height: radius * 2 }}
      >
        <rect x={-80} y={0} width={160} height={80} fill="#7a2920" />
        <rect x={-80} y={-80} width={160} height={80} fill="#5a1c15" />
        <line x1={0} y1={-80} x2={0} y2={80} stroke="var(--gold)" strokeWidth={1.2} strokeDasharray="4 4" />
        <path d={neckRing} fill="var(--paper-2)" stroke="var(--gold)" strokeWidth={2} />
        <line x1={-80} y1={0} x2={80} y2={0} stroke="var(--gold)" strokeWidth={2} />
        <circle r={4} fill="var(--paper)" stroke="var(--ink)" />
        <text x={8} y={-9} fontSize={12} fill="var(--paper)" fontFamily="var(--font-tech)">A</text>
      </svg>
      <p
        className="absolute hidden whitespace-nowrap text-right font-tech sm:block text-[11px] text-ink-2"
        style={{ left: centre.x + radius - 260, top: centre.y + radius + 10, width: 260 }}
      >
        {label}
      </p>
    </div>
  );
}
