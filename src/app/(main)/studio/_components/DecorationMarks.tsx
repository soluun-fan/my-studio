import { fillTemplate } from "@/lib/i18n/fillTemplate";
import { useDictionary } from "@/lib/i18n/useDictionary";
import { pieceAnchors } from "@/lib/prints/pieceAnchors";
import type { DraftedPattern, PieceLayout } from "@/types/pattern";
import type { PieceGraphic } from "@/types/pieceGraphic";
import { pieceFrameOf } from "../_features/pieceFrameOf";

type DecorationMarksProps = { pattern: DraftedPattern; layout: PieceLayout; graphics: PieceGraphic[] };

/** Line width and the cross's arm (cm) of a placement mark on the printed pattern. */
const LINE_CM = 0.05, CROSS_CM = 0.8;

/**
 * Where each decoration copied from a photo goes on its piece (D-82), kept in the SVG and PDF export: its box dashed at the size,
 * place and turn it was given, a cross at its middle, and what it is; on one of a pair (a sleeve, a jacket's front), which piece
 * carries it; on the deel's body, which layer and side; on a piece cut on the fold, when it lies on the half past the fold (the wearer's right), that it goes there once unfolded.
 */
export default function DecorationMarks({ pattern, layout, graphics }: DecorationMarksProps) {
  const t = useDictionary().photo.reference;
  const byId = new Map(pattern.pieces.map((piece) => [piece.id, piece]));
  return graphics.map((graphic) => {
    const piece = byId.get(graphic.piece);
    if (!piece || !graphic.decoration) return null;
    const { x, y, width } = graphic, height = width * graphic.aspect;
    const label = fillTemplate(t.placeMark, { name: t.decorations[graphic.decoration.kind] });
    const fold = pieceAnchors(piece).foldX, body = piece.bounds.maxX - (fold ?? 0) >= (fold ?? 0) - piece.bounds.minX ? 1 : -1;
    const isPastFold = fold !== undefined && (x - fold) * body < 0;
    // The deel's body is cut in four (D-83): say which layer and side it goes on.
    const layer = piece.id === "deelBody" ? `${t.deelPlace[graphic.face ?? "front"]}, ${t.deelPlace[graphic.side ?? "left"]}` : null;
    const only = layer ?? (graphic.side === "left" ? t.leftOnly : graphic.side === "right" ? t.rightOnly : isPastFold ? t.otherHalf : null);
    return (
      <g key={graphic.id} data-decoration-mark={graphic.id} transform={`${pieceFrameOf(piece, layout)} rotate(${graphic.angle} ${x} ${y})`} style={{ stroke: "var(--print-mark, #b0306a)", fill: "var(--print-mark, #b0306a)" }}>
        <rect x={x - width / 2} y={y - height / 2} width={width} height={height} fill="none" strokeWidth={LINE_CM} strokeDasharray="0.4 0.3" />
        <path d={`M${x - CROSS_CM} ${y}H${x + CROSS_CM}M${x} ${y - CROSS_CM}V${y + CROSS_CM}`} fill="none" strokeWidth={LINE_CM} />
        <text x={x} y={y + height / 2 + 1.1} fontSize={0.9} textAnchor="middle" stroke="none">{only ? `${label} (${only})` : label}</text>
      </g>
    );
  });
}
