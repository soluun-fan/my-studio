import type { DraftPoints } from "@/types/dress";

type ConstructionPointsProps = { points: DraftPoints };

/** The book's numbered points, so a pattern-maker can compare the draft with ALD p.16 point by point. */
export default function ConstructionPoints({ points }: ConstructionPointsProps) {
  const numbered = Object.entries(points).filter(
    ([id, point]) => /^\d+$/.test(id) && Number.isFinite(point.x) && Number.isFinite(point.y),
  );

  return (
    <g>
      {numbered.map(([id, point]) => (
        <g key={id}>
          <circle cx={point.x} cy={point.y} r={1.4} fill="var(--dim)" />
          <text x={point.x + 2.2} y={point.y - 2.2} fill="var(--dim)" fontSize={5} fontWeight={600}>
            {id}
          </text>
        </g>
      ))}
    </g>
  );
}
