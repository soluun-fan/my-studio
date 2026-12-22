import { pieceLabel } from "@/lib/pattern/pieceLabel";
import { lengthIn } from "../_features/lengthIn";
import { useStudioSettings } from "../_features/useStudioSettings";
import { fillTemplate } from "@/lib/i18n/fillTemplate";
import { useDictionary } from "@/lib/i18n/useDictionary";
import { outlineVertices } from "@/lib/pattern/outlineVertices";
import { outlineSegments } from "@/lib/pattern/outlineSegments";
import { segmentLength } from "@/lib/pattern/segmentLength";
import type { DraftedPattern, GarmentSpec, PieceLayout, Point } from "@/types/pattern";
import type { ClothPieceId } from "@/types/freePiece";
import { pieceOffsetsOf } from "../_features/pieceOffsetsOf";
import PointHandle from "./PointHandle";

type PointHandlesProps = {
  pattern: DraftedPattern;
  spec: GarmentSpec;
  scale: number;
  /** Pieces moved, turned or flipped on the sheet. */
  layout: PieceLayout;
  onPointMove: (piece: ClothPieceId, point: string, offset: Point | null) => void;
};

const STILL: Point = { x: 0, y: 0 };

/** A grip on every corner of every piece's outline, for CLO's Edit Pattern: drag one to reshape the piece. */
export default function PointHandles({ pattern, spec, scale, onPointMove, layout }: PointHandlesProps) {
  const t = useDictionary(), { units } = useStudioSettings();
  return pattern.pieces.flatMap((piece) => {
    const offsets = pieceOffsetsOf(spec, piece.id);
    const segments = outlineSegments(piece);
    // The lengths of the two edges meeting at a point, read while it is dragged (CLO shows them beside the pointer).
    const lengthAt = (index: number | null) => (index === null ? null : lengthIn(segmentLength(segments[index].from, segments[index].segment), units, 1, t.pattern.units));
    return outlineVertices(piece).map((vertex, k) => {
      const offset = offsets[vertex.name];
      const lengths = [lengthAt(vertex.incoming), lengthAt(vertex.outgoing)].filter(Boolean).join(" · ");
      const label = fillTemplate(t.toolbar.dragPoint, { n: String(k + 1), piece: pieceLabel(piece, t.pattern.pieces) });
      return (
        <PointHandle
          placement={layout[piece.id]}
          key={`${piece.id}/${vertex.name}`}
          piece={piece}
          at={vertex.at}
          offset={offset ?? STILL}
          isMoved={Boolean(offset)}
          scale={scale}
          label={label}
          lengths={lengths}
          onMove={(next) => onPointMove(piece.id, vertex.name, next)}
        />
      );
    });
  });
}
