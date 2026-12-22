import { useDictionary } from "@/lib/i18n/useDictionary";
import type { DraftedPattern, PieceLayout } from "@/types/pattern";
import { pieceFrameOf } from "../_features/pieceFrameOf";
import type { PrintLayout } from "../_features/usePrintLayout";
import DecorationMarks from "./DecorationMarks";
import EmbroideryMarks from "./EmbroideryMarks";

type PrintMarksLayerProps = { pattern: DraftedPattern; layout: PieceLayout; prints: PrintLayout };

const INK = "var(--print-mark, #b0306a)", SIZE = 0.6;

/**
 * The print's marks on the pattern (D-72), kept in the SVG and PDF export: a match mark where the same stripe must meet on both
 * sides of a seam (the side seam's top, the sleeve's underarm), "one way" by the grain when the print has an up, the line the
 * border print reaches above each hem, the placed motif's outline and each embroidery's lines.
 */
export default function PrintMarksLayer({ pattern, layout, prints }: PrintMarksLayerProps) {
  const t = useDictionary().prints;
  return (
    <g data-print-marks="true" style={{ pointerEvents: "none" }}>
      {pattern.pieces.map((piece) => {
        const side = prints.offsets[piece.id]?.isMatched ? prints.anchors[piece.id]?.side : undefined;
        const hem = prints.hems[piece.id], depth = prints.plan?.border?.depthCm ?? 0;
        const motif = prints.motif?.piece === piece.id ? prints.motif : null;
        const grain = piece.grainline, middle = { x: (grain.from.x + grain.to.x) / 2, y: (grain.from.y + grain.to.y) / 2 };
        return (
          <g key={piece.id} transform={pieceFrameOf(piece, layout)} style={{ fill: INK, stroke: INK }}>
            {side && (
              <g>
                <title>{t.matchHint}</title>
                <path d={`M${side.x} ${side.y - SIZE}L${side.x + SIZE} ${side.y}L${side.x} ${side.y + SIZE}L${side.x - SIZE} ${side.y}Z`} strokeWidth={0.05} />
                <text x={side.x - SIZE * 1.6} y={side.y + 0.35} fontSize={1} textAnchor="end" stroke="none">{t.matchMark}</text>
              </g>
            )}
            {prints.isOneWay && <text x={middle.x + 0.8} y={middle.y} fontSize={1.1} stroke="none">{t.oneWayMark}</text>}
            {hem && depth > 0 && (
              <g>
                <line x1={hem.minX} y1={hem.y - depth} x2={hem.maxX} y2={hem.y - depth} strokeWidth={0.06} strokeDasharray="0.6 0.3" fill="none" />
                <text x={(hem.minX + hem.maxX) / 2} y={hem.y - depth - 0.4} fontSize={0.9} textAnchor="middle" stroke="none">{t.borderEdge}</text>
              </g>
            )}
            {motif && prints.plan?.motif && (
              <g>
                <rect x={motif.x - motif.width / 2} y={motif.y - motif.width / 2} width={motif.width} height={motif.width} fill="none" strokeWidth={0.06} strokeDasharray="0.5 0.3" />
                <text x={motif.x} y={motif.y + motif.width / 2 + 1.1} fontSize={0.9} textAnchor="middle" stroke="none">{t.khee[prints.plan.motif.khee]}</text>
              </g>
            )}
          </g>
        );
      })}
      <EmbroideryMarks pattern={pattern} layout={layout} graphics={prints.look.spec.graphics ?? []} />
      <DecorationMarks pattern={pattern} layout={layout} graphics={prints.look.spec.graphics ?? []} />
    </g>
  );
}
