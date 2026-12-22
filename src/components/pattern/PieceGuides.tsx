import type { Dictionary } from "@/types/i18n";
import type { PieceGuide } from "@/types/pattern";

type PieceGuidesProps = { guides: PieceGuide[]; labels: Pick<Dictionary["pattern"], "foldLine" | "guideMarks"> };

/**
 * Dash-dot guide lines inside a piece with a small caption: each fold line (the neckband's) captioned "fold line"; a marked line (a
 * knot button's cross, the deel's neck cuts and энгэр, a pocket's or patch's place) captioned once per kind, at its first line.
 */
export default function PieceGuides({ guides, labels }: PieceGuidesProps) {
  return (
    <g style={{ stroke: "var(--grain, #6a52c7)" }} strokeWidth={0.05} strokeDasharray="0.8 0.25 0.15 0.25">
      {guides.map((guide, index) => {
        const isFirstOfMark = guide.mark !== undefined && guides.findIndex(({ mark }) => mark === guide.mark) === index;
        const caption = guide.mark === undefined ? labels.foldLine : isFirstOfMark ? labels.guideMarks[guide.mark] : null;
        return (
          <g key={`${guide.from.x}-${guide.from.y}-${index}`}>
            <line x1={guide.from.x} y1={guide.from.y} x2={guide.to.x} y2={guide.to.y} />
            {caption && (
              <text x={guide.from.x + 0.6} y={guide.from.y - 0.25} fontSize={0.65} style={{ fill: "var(--grain, #6a52c7)", stroke: "none" }}>
                {caption}
              </text>
            )}
          </g>
        );
      })}
    </g>
  );
}
