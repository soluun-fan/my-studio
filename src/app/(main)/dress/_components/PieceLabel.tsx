import type { Point } from "@/types/pattern";

type PieceLabelProps = { at: Point; name: string; altName: string; lines: string[] };

/** ALD p.35 pattern information block: piece name in both languages, then cutting, size and allowance lines (mm units). */
export default function PieceLabel({ at, name, altName, lines }: PieceLabelProps) {
  // Rough text width (Inter at these sizes ≈ 0.62 em per character) for the background panel.
  const width = Math.max(name.length * 11 * 0.68, ...lines.map((line) => line.length * 5.5 * 0.6), 60) + 8;
  const height = 21 + lines.length * 7;
  return (
    <g className="layer-labels" fill="var(--ink)">
      <rect x={at.x - 4} y={at.y - 11} width={width} height={height} rx={1.5} fill="var(--surface)" fillOpacity={0.88} stroke="var(--line-strong)" strokeWidth={0.3} />
      <text x={at.x} y={at.y} fontSize={11} fontWeight={700} letterSpacing={0.2}>
        {name.toUpperCase()}
      </text>
      <text x={at.x} y={at.y + 7.5} fontSize={6} fill="var(--ink-2)">
        {altName}
      </text>
      <line x1={at.x} y1={at.y + 10.5} x2={at.x + width - 8} y2={at.y + 10.5} stroke="var(--ink-3)" strokeWidth={0.3} />
      {lines.map((line, index) => (
        <text key={line} x={at.x} y={at.y + 17 + index * 7} fontSize={5.5} fill="var(--ink-2)" letterSpacing={0.2}>
          {line}
        </text>
      ))}
    </g>
  );
}
