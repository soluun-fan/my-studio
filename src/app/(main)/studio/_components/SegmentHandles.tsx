import { fillTemplate } from "@/lib/i18n/fillTemplate";
import { useDictionary } from "@/lib/i18n/useDictionary";
import { outlineSegments } from "@/lib/pattern/outlineSegments";
import type { DraftedPattern, PieceId, PieceLayout, Point, PointMoves } from "@/types/pattern";
import { segmentName } from "../_features/segmentName";
import SegmentHandle from "./SegmentHandle";

/** The outline edge picked with the edit tool: which piece, and which segment of its outline. */
export type PickedSegment = { piece: PieceId; index: number };

type SegmentHandlesProps = {
  pattern: DraftedPattern;
  pointMoves: PointMoves | undefined;
  scale: number;
  layout: PieceLayout;
  picked: PickedSegment | null;
  onPick: (picked: PickedSegment) => void;
  onPointMove: (piece: PieceId, point: string, offset: Point | null) => void;
};

/** Every edge of every piece's outline as a grab band for the edit tool (drawn under the corner points). */
export default function SegmentHandles({ pattern, pointMoves, scale, layout, picked, onPick, onPointMove }: SegmentHandlesProps) {
  const t = useDictionary();
  return pattern.pieces.flatMap((piece) => {
    const segments = outlineSegments(piece);
    const outline = segments.map((at) => at.segment);
    return segments.map((at) => (
      <SegmentHandle
        key={`${piece.id}/${at.index}`}
        piece={piece}
        at={at}
        offsets={pointMoves?.[piece.id]}
        scale={scale}
        placement={layout[piece.id]}
        label={fillTemplate(t.segments.dragSegment, { edge: segmentName(outline, at.index, t.segments), piece: t.pattern.pieces[piece.id] })}
        isSelected={picked?.piece === piece.id && picked.index === at.index}
        onPointMove={(point, offset) => onPointMove(piece.id, point, offset)}
        onSelect={() => onPick({ piece: piece.id, index: at.index })}
      />
    ));
  });
}
