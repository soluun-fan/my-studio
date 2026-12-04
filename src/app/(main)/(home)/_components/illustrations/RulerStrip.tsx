const TICK_GAP = 12;
const TICKS = Array.from({ length: 201 }, (_, index) => index);

/** A slightly tilted dressmaker's ruler laid across the page as a section divider. */
export default function RulerStrip() {
  return (
    <div aria-hidden className="relative z-10 -my-2 flex justify-center overflow-hidden py-4">
      <svg width={TICKS.length * TICK_GAP} height={44} className="shrink-0 -rotate-[0.8deg] drop-shadow-[0_6px_8px_rgb(16_24_40/0.15)]">
        <rect x={1} y={1} width={TICKS.length * TICK_GAP - 2} height={42} className="fill-[var(--piece-4)] stroke-ink" strokeWidth={1.5} />
        {TICKS.map((tick) => (
          <line
            key={tick}
            x1={6 + tick * TICK_GAP}
            x2={6 + tick * TICK_GAP}
            y1={1}
            y2={tick % 10 === 0 ? 20 : tick % 5 === 0 ? 14 : 9}
            className="stroke-ink"
            strokeWidth={1}
          />
        ))}
        {TICKS.filter((tick) => tick % 10 === 0).map((tick) => (
          <text key={tick} x={6 + tick * TICK_GAP} y={34} textAnchor="middle" className="fill-ink text-[10px] font-semibold">
            {tick / 10}
          </text>
        ))}
      </svg>
    </div>
  );
}
