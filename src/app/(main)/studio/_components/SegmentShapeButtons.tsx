import { addedPointNameOf } from "@/lib/pattern/addedPointNameOf";
import { useDictionary } from "@/lib/i18n/useDictionary";
import type { OutlineSegmentAt } from "@/lib/pattern/outlineSegments";
import { segmentLength } from "@/lib/pattern/segmentLength";
import type { Point } from "@/types/pattern";
import type { PartShape } from "@/types/outlineEdits";

type SegmentShapeButtonsProps = {
  at: OutlineSegmentAt;
  /** The part's own shape as the user left it (none: as drafted). */
  shape: PartShape | undefined;
  onAdd: () => void;
  onShape: (shape: PartShape | null) => void;
  onDeletePoint: (point: string) => void;
};

/** How far (share of its length) "Make curve" bows a straight edge out, to the left of its drawing direction. */
const BOW = 0.12;
const button = "rounded-md border border-line bg-surface-2 px-2 py-1 text-[11.5px] font-medium hover:bg-surface-3 disabled:opacity-40";

/** The picked edge's shape commands (CLO's Add Point, Convert to Curve / Straight, Delete Point). */
export default function SegmentShapeButtons({ at, shape, onAdd, onShape, onDeletePoint }: SegmentShapeButtonsProps) {
  const text = useDictionary().segments;
  const { segment, from } = at;
  const isFold = Boolean(segment.onFold);
  const bow = (): PartShape => {
    const length = segmentLength(from, segment);
    const along: Point = { x: (segment.to.x - from.x) / length, y: (segment.to.y - from.y) / length };
    const out = { x: along.y * length * BOW, y: -along.x * length * BOW };
    return { kind: "curve", c1: out, c2: out };
  };
  // "Drafted shape" undoes either; a curve made here always bows visibly, whatever the draft had.
  const toggle = () => onShape(segment.kind === "cubic" ? { kind: "line" } : bow());
  const ends = [{ name: at.start.name, label: text.deleteStart }, { name: at.end.name, label: text.deleteEnd }].filter(({ name }) => addedPointNameOf(name));
  return (
    <div className="mt-2 flex flex-wrap gap-1.5">
      <button type="button" className={button} onClick={onAdd}>{text.addPoint}</button>
      <button type="button" className={button} onClick={toggle} disabled={isFold}>{segment.kind === "cubic" ? text.makeStraight : text.makeCurve}</button>
      {shape && <button type="button" className={button} onClick={() => onShape(null)}>{text.resetShape}</button>}
      {ends.map(({ name, label }) => <button key={name} type="button" className={button} onClick={() => onDeletePoint(name)}>{label}</button>)}
      <p className="mt-1 text-[11px] text-ink/60">{isFold ? text.foldNote : text.addPointNote}</p>
    </div>
  );
}
