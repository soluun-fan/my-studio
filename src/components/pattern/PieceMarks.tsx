import type { Dictionary } from "@/types/i18n";
import type { PieceMark } from "@/types/pieceMark";

type PieceMarksProps = { marks: PieceMark[]; labels: Dictionary["pattern"]["marks"] };

/** Drafted lines inside a piece (the deel's энгэр, its back neck), long-dashed, each captioned once at its middle. */
export default function PieceMarks({ marks, labels }: PieceMarksProps) {
  return (
    <g style={{ stroke: "var(--ink, #1e293b)" }} strokeWidth={0.06} strokeDasharray="1.2 0.4" fill="none">
      {marks.map((mark) => {
        const middle = mark.points[Math.floor(mark.points.length / 2)];
        return (
          <g key={mark.label}>
            <polyline points={mark.points.map(({ x, y }) => `${x},${y}`).join(" ")} />
            <text x={middle.x + (mark.isCaptionLeft ? -0.5 : 0.5)} y={middle.y - 0.3} fontSize={0.8} textAnchor={mark.isCaptionLeft ? "end" : undefined} style={{ fill: "var(--ink, #1e293b)", stroke: "none" }}>
              {labels[mark.label]}
            </text>
          </g>
        );
      })}
    </g>
  );
}
