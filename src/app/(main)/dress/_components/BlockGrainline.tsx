import type { Point } from "@/types/pattern";

type BlockGrainlineProps = { from: Point; to: Point; label: string };

/** Grainline arrow in mm units (the shared GrainlineArrow is sized for cm). */
export default function BlockGrainline({ from, to, label }: BlockGrainlineProps) {
  const head = 6;
  const midY = (from.y + to.y) / 2;
  return (
    <g stroke="var(--grain)" strokeWidth={0.6} fill="none" strokeLinecap="round" strokeLinejoin="round">
      <line x1={from.x} y1={from.y} x2={to.x} y2={to.y} />
      <polyline points={`${from.x - head / 2},${from.y + head} ${from.x},${from.y} ${from.x + head / 2},${from.y + head}`} />
      <polyline points={`${to.x - head / 2},${to.y - head} ${to.x},${to.y} ${to.x + head / 2},${to.y - head}`} />
      <text
        x={from.x - 3}
        y={midY}
        fill="var(--grain)"
        stroke="none"
        fontSize={5}
        letterSpacing={0.6}
        textAnchor="middle"
        transform={`rotate(-90 ${from.x - 3} ${midY})`}
      >
        {label}
      </text>
    </g>
  );
}
