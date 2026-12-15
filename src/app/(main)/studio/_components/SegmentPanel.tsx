import { useState } from "react";
import { fillTemplate } from "@/lib/i18n/fillTemplate";
import { useDictionary } from "@/lib/i18n/useDictionary";
import { outlineSegments } from "@/lib/pattern/outlineSegments";
import { segmentLength } from "@/lib/pattern/segmentLength";
import { segmentLengthMove } from "@/lib/pattern/segmentLengthMove";
import type { PatternPiece, Point } from "@/types/pattern";
import { segmentName } from "../_features/segmentName";
import TransformField from "./TransformField";

type SegmentPanelProps = {
  /** The piece of the picked edge, and the edge's index in its outline; none picked yet shows how to pick one. */
  piece: PatternPiece | undefined;
  index: number;
  offsets: Record<string, Point> | undefined;
  onPointMove: (point: string, offset: Point | null) => void;
};

const STILL: Point = { x: 0, y: 0 };

/** CLO's segment length under the edit tool: the picked edge's length, and an exact one typed in (its end point slides). */
export default function SegmentPanel({ piece, index, offsets, onPointMove }: SegmentPanelProps) {
  const t = useDictionary();
  const text = t.segments;
  const [isUnreachable, setIsUnreachable] = useState(false);
  const box = "absolute top-3 left-3 z-10 w-56 rounded-lg border border-line bg-surface/95 p-3 text-[12px] shadow-lg backdrop-blur";
  const segments = piece ? outlineSegments(piece) : [];
  const at = segments[index];
  if (!piece || !at) return <p className={box}>{text.pickSegment}</p>;
  const title = fillTemplate(text.panel, { edge: segmentName(segments.map((each) => each.segment), index, text), piece: t.pattern.pieces[piece.id] });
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
      <TransformField label={text.length} value={segmentLength(at.from, at.segment)} step={0.5} min={0.5} max={300} onChange={typeLength} />
      <p className="mt-2 text-[11px] text-ink/60">{text.lengthNote}</p>
      {isUnreachable && <p role="alert" className="mt-1 text-[11px] text-bad">{text.unreachable}</p>}
    </section>
  );
}
