import { pieceLabel } from "@/lib/pattern/pieceLabel";
import { useStudioSettings } from "../_features/useStudioSettings";
import { useState } from "react";
import { fillTemplate } from "@/lib/i18n/fillTemplate";
import { useDictionary } from "@/lib/i18n/useDictionary";
import { outlineSegments } from "@/lib/pattern/outlineSegments";
import { segmentLength } from "@/lib/pattern/segmentLength";
import { segmentLengthMove } from "@/lib/pattern/segmentLengthMove";
import type { PatternPiece, Point } from "@/types/pattern";
import type { PartShape } from "@/types/outlineEdits";
import { segmentName } from "../_features/segmentName";
import { partKeyAt } from "../_features/partKeyAt";
import SegmentShapeButtons from "./SegmentShapeButtons";
import TransformField from "./TransformField";

type SegmentPanelProps = {
  /** The piece of the picked edge, and the edge's index in its outline; none picked yet shows how to pick one. */
  piece: PatternPiece | undefined;
  index: number;
  offsets: Record<string, Point> | undefined;
  /** The piece's parts bent or straightened by hand, by part key. */
  shapes: Record<string, PartShape> | undefined;
  onPointMove: (point: string, offset: Point | null) => void;
  onAddPoint: (partKey: string, along: number) => void;
  onShape: (partKey: string, shape: PartShape | null) => void;
};

const STILL: Point = { x: 0, y: 0 };

/**
 * CLO's segment tools under the edit tool: the picked edge's length and an exact one typed in (its end point slides), add a
 * point on it, make it curved or straight, delete an added point at its ends.
 */
export default function SegmentPanel({ piece, index, offsets, shapes, onPointMove, onAddPoint, onShape }: SegmentPanelProps) {
  const t = useDictionary();
  const text = t.segments;
  const inches = useStudioSettings().units === "in", perUnit = inches ? 2.54 : 1;
  const [isUnreachable, setIsUnreachable] = useState(false);
  const box = "absolute top-3 left-3 z-10 w-56 rounded-lg border border-line bg-surface/95 p-3 text-[12px] shadow-lg backdrop-blur";
  const segments = piece ? outlineSegments(piece) : [];
  const at = segments[index];
  if (!piece || !at) return <p className={box}>{text.pickSegment}</p>;
  const title = fillTemplate(text.panel, { edge: segmentName(segments.map((each) => each.segment), index, text), piece: pieceLabel(piece, t.pattern.pieces) });
  const typeLength = (target: number) => {
    const move = segmentLengthMove(piece, index, target);
    setIsUnreachable(!move);
    if (!move) return;
    const was = offsets?.[move.point] ?? STILL;
    onPointMove(move.point, { x: Math.round((was.x + move.by.x) * 100) / 100, y: Math.round((was.y + move.by.y) * 100) / 100 });
  };
  return (
    <section aria-label={title} className={box}>
      <h3 className="mb-2 font-semibold">{title}</h3>
      <TransformField label={inches ? text.lengthInches : text.length} value={segmentLength(at.from, at.segment) / perUnit} step={inches ? 0.125 : 0.5} min={0.5 / perUnit} max={300 / perUnit}
        onChange={(typed) => typeLength(typed * perUnit)} />
      <p className="mt-2 text-[11px] text-ink/60">{text.lengthNote}</p>
      {isUnreachable && <p role="alert" className="mt-1 text-[11px] text-bad">{text.unreachable}</p>}
      <SegmentShapeButtons at={at} shape={shapes?.[partKeyAt(piece, index)]} onAdd={() => onAddPoint(partKeyAt(piece, index), 0.5)}
        onShape={(shape) => onShape(partKeyAt(piece, index), shape)} onDeletePoint={(point) => onPointMove(point, null)} />
    </section>
  );
}
