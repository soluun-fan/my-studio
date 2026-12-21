import type { PieceDraft } from "@/types/pattern";

type Guide = NonNullable<PieceDraft["guides"]>[number];
type PieceGuidesProps = { guides: Guide[]; labels: Record<NonNullable<Guide["kind"]>, string> };

/**
 * Dash-dot guide lines inside a piece with a small caption naming each: a fold line (the neckband's), a stitching line, a
 * pocket's placement or its opening's marks. A guide's caption is written once per kind and place, not on every side of a box.
 */
export default function PieceGuides({ guides, labels }: PieceGuidesProps) {
  const captioned = new Set<string>();
  return (
    <g style={{ stroke: "var(--grain, #6a52c7)" }} strokeWidth={0.05} strokeDasharray="0.8 0.25 0.15 0.25">
      {guides.map((guide, k) => {
        const kind = guide.kind ?? "fold";
        const isFirst = kind === "fold" || !captioned.has(kind);
        captioned.add(kind);
        return (
          <g key={`${guide.from.x}-${guide.from.y}-${k}`}>
            <line x1={guide.from.x} y1={guide.from.y} x2={guide.to.x} y2={guide.to.y} strokeDasharray={kind === "opening" ? "none" : undefined} />
            {isFirst && <text x={guide.from.x + 0.6} y={guide.from.y - 0.25} fontSize={0.65} style={{ fill: "var(--grain, #6a52c7)", stroke: "none" }}>
              {labels[kind]}
            </text>}
          </g>
        );
      })}
    </g>
  );
}
