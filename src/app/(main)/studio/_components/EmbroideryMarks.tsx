import { KHEE_DRAWINGS } from "@/lib/prints/kheeDrawings";
import type { DraftedPattern, PieceLayout } from "@/types/pattern";
import type { PieceGraphic } from "@/types/pieceGraphic";
import { pieceFrameOf } from "../_features/pieceFrameOf";

type EmbroideryMarksProps = { pattern: DraftedPattern; layout: PieceLayout; graphics: PieceGraphic[] };

/** Line width (cm) of an embroidery mark on the printed pattern. */
const LINE_CM = 0.05;

/**
 * Each embroidered хээ's outline on its piece (D-72), the line the embroiderer follows, kept in the SVG and PDF export: the
 * ornament's own lines at the size, place and turn it was given, with its frame dashed round it.
 */
export default function EmbroideryMarks({ pattern, layout, graphics }: EmbroideryMarksProps) {
  const byId = new Map(pattern.pieces.map((piece) => [piece.id, piece]));
  return graphics.map((graphic) => {
    const piece = byId.get(graphic.piece);
    if (!piece || !graphic.motif) return null;
    const drawing = KHEE_DRAWINGS[graphic.motif.khee], scale = graphic.width / drawing.tileMm, { x, y, width } = graphic;
    return (
      <g key={graphic.id} data-embroidery-mark={graphic.id} transform={`${pieceFrameOf(piece, layout)} rotate(${graphic.angle} ${x} ${y})`} fill="none" style={{ stroke: "var(--print-mark, #b0306a)" }}>
        <rect x={x - width / 2} y={y - width / 2} width={width} height={width} strokeWidth={LINE_CM} strokeDasharray="0.4 0.3" />
        <g transform={`translate(${x - width / 2} ${y - width / 2}) scale(${scale})`} strokeWidth={LINE_CM / scale} strokeLinejoin="round">
          {drawing.strokes.filter((stroke) => !stroke.halo).map((stroke, index) => (
            <path key={index} d={`M${stroke.points.map((point) => `${point.x.toFixed(2)} ${point.y.toFixed(2)}`).join("L")}${stroke.isClosed ? "Z" : ""}`} />
          ))}
          {drawing.rects?.map((rect, index) => <rect key={`r${index}`} x={rect.x} y={rect.y} width={rect.width} height={rect.height} />)}
        </g>
      </g>
    );
  });
}
