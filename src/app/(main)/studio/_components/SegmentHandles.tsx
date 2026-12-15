import { pieceLabel } from "@/lib/pattern/pieceLabel";
import { fillTemplate } from "@/lib/i18n/fillTemplate";
import { useDictionary } from "@/lib/i18n/useDictionary";
import { outlineSegments } from "@/lib/pattern/outlineSegments";
import type { DraftedPattern, GarmentSpec, PieceLayout, Point } from "@/types/pattern";
import type { ClothPieceId } from "@/types/freePiece";
import { partKeyAt } from "../_features/partKeyAt";
import { pieceOffsetsOf } from "../_features/pieceOffsetsOf";
import { segmentName } from "../_features/segmentName";
import SegmentHandle from "./SegmentHandle";

/** The outline edge picked with the edit tool: which piece, and which segment of its outline. */
export type PickedSegment = { piece: ClothPieceId; index: number };

type SegmentHandlesProps = {
  pattern: DraftedPattern;
  spec: GarmentSpec;
  scale: number;
  layout: PieceLayout;
  picked: PickedSegment | null;
  onPick: (picked: PickedSegment) => void;
  onPointMove: (piece: ClothPieceId, point: string, offset: Point | null) => void;
  onAddPoint: (piece: ClothPieceId, partKey: string, along: number) => void;
};

/** Every edge of every piece's outline as a grab band for the edit tool (drawn under the corner points). */
export default function SegmentHandles({ pattern, spec, scale, layout, picked, onPick, onPointMove, onAddPoint }: SegmentHandlesProps) {
  const t = useDictionary();
  return pattern.pieces.flatMap((piece) => {
    const segments = outlineSegments(piece);
    const outline = segments.map((at) => at.segment);
    const offsets = pieceOffsetsOf(spec, piece.id);
    return segments.map((at) => (
      <SegmentHandle
        key={`${piece.id}/${at.index}`}
        piece={piece}
        at={at}
        offsets={offsets}
        scale={scale}
        placement={layout[piece.id]}
        label={fillTemplate(t.segments.dragSegment, { edge: segmentName(outline, at.index, t.segments), piece: pieceLabel(piece, t.pattern.pieces) })}
        isSelected={picked?.piece === piece.id && picked.index === at.index}
        onPointMove={(point, offset) => onPointMove(piece.id, point, offset)}
        onSelect={() => onPick({ piece: piece.id, index: at.index })}
        onAddPoint={(along) => onAddPoint(piece.id, partKeyAt(piece, at.index), along)}
      />
    ));
  });
}
