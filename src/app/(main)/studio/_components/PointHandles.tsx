import { fillTemplate } from "@/lib/i18n/fillTemplate";
import { useDictionary } from "@/lib/i18n/useDictionary";
import { outlineVertices } from "@/lib/pattern/outlineVertices";
import type { DraftedPattern, PieceLayout, PieceId, Point, PointMoves } from "@/types/pattern";
import PointHandle from "./PointHandle";

type PointHandlesProps = {
  pattern: DraftedPattern;
  pointMoves: PointMoves | undefined;
  scale: number;
  /** Pieces moved, turned or flipped on the sheet. */
  layout: PieceLayout;
  onPointMove: (piece: PieceId, point: string, offset: Point | null) => void;
};

const STILL: Point = { x: 0, y: 0 };

/** A grip on every corner of every piece's outline, for CLO's Edit Pattern: drag one to reshape the piece. */
export default function PointHandles({ pattern, pointMoves, scale, onPointMove, layout }: PointHandlesProps) {
  const t = useDictionary();
  return pattern.pieces.flatMap((piece) =>
    outlineVertices(piece).map((vertex, k) => {
      const offset = pointMoves?.[piece.id]?.[vertex.name];
      const label = fillTemplate(t.toolbar.dragPoint, { n: String(k + 1), piece: t.pattern.pieces[piece.id] });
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
          onMove={(next) => onPointMove(piece.id, vertex.name, next)}
        />
      );
    }),
  );
}
