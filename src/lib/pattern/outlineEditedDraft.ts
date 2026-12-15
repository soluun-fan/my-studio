import type { OutlineSegment, PieceDraft, Point } from "@/types/pattern";
import type { PieceOutlineEdits } from "@/types/outlineEdits";
import { outlineSegments } from "./outlineSegments";
import { splitSegmentAt } from "./splitSegmentAt";

const add = (a: Point, b: Point): Point => ({ x: a.x + b.x, y: a.y + b.y });
const STILL: Point = { x: 0, y: 0 };
const third = (a: Point, b: Point, t: number): Point => ({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t });

/**
 * A piece with its outline edits applied (CLO's Add Point and Edit Curve Point): each drafted segment cut at the points added
 * on it (each then moved by hand; on the fold only along it), and each part bent or straightened as the user left it. A part
 * not reshaped keeps its share of the drafted curve; a bent one has its handles where `shapes` puts them from its chord's thirds. Parts of one drafted
 * segment keep its edge tag and are marked `continues`, so 3D still sews them as one edge. The result names every corner and
 * part (`pointNames`, `partKeys`) for the edit tool. With nothing to apply, the draft itself.
 */
export function outlineEditedDraft(draft: PieceDraft, edits: PieceOutlineEdits | undefined): PieceDraft {
  if (!edits || (!Object.keys(edits.added ?? {}).length && !Object.keys(edits.shapes ?? {}).length)) return draft;
  const outline: OutlineSegment[] = [];
  const pointNames: string[] = [];
  const partKeys: string[] = [];
  const segments = outlineSegments(draft);
  for (const at of segments) {
    const key = at.start.name;
    const added = (edits.added?.[key] ?? []).filter(({ t }) => t > 0 && t < 1).sort((a, b) => a.t - b.t);
    const { segment } = at;
    const handles: [Point, Point] | null = segment.kind === "cubic" ? [segment.c1, segment.c2] : null;
    const parts = splitSegmentAt(at.from, segment.to, handles, added.map(({ t }) => t));
    const moveOf = (k: number): Point => {
      const by = added[k - 1]?.by ?? STILL;
      return segment.onFold ? { x: 0, y: by.y } : by;
    };
    parts.forEach((part, k) => {
      const [startBy, endBy] = [k === 0 ? STILL : moveOf(k), k === parts.length - 1 ? STILL : moveOf(k + 1)];
      const [from, to] = [add(part.from, startBy), add(part.to, endBy)];
      const shape = edits.shapes?.[`${key}/${k}`];
      const thirds: [Point, Point] = [third(from, to, 1 / 3), third(from, to, 2 / 3)];
      const base: [Point, Point] = part.handles ? [add(part.handles[0], startBy), add(part.handles[1], endBy)] : thirds;
      const tags = { onFold: segment.onFold, isHem: segment.isHem, edge: segment.edge, continues: k < parts.length - 1 || undefined };
      const isCurve = shape ? shape.kind === "curve" : Boolean(part.handles);
      const [c1, c2] = shape?.kind === "curve" ? [add(thirds[0], shape.c1), add(thirds[1], shape.c2)] : base;
      outline.push(clean(isCurve ? { kind: "cubic", c1, c2, to, ...tags } : { kind: "line", to, ...tags }));
      pointNames.push(k === 0 ? key : `${key}+${k - 1}`);
      partKeys.push(`${key}/${k}`);
    });
  }
  const last = segments.at(-1);
  const isClosed = last ? last.end.name === segments[0].start.name : true;
  if (!isClosed && last) pointNames.push(last.end.name);
  return { ...draft, outline, pointNames, partKeys };
}

/** Leaves out tags that are not set, so an edited segment reads as a drafted one. */
function clean(segment: OutlineSegment): OutlineSegment {
  const out: Record<string, unknown> = { ...segment };
  for (const field of ["onFold", "isHem", "edge", "continues"]) if (out[field] === undefined) delete out[field];
  return out as OutlineSegment;
}
