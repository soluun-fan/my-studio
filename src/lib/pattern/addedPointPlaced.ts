import type { PieceDraft, Point } from "@/types/pattern";
import type { PartShape, PieceOutlineEdits } from "@/types/outlineEdits";
import { cubicPoint } from "./cubicPoint";
import { outlineEditedDraft } from "./outlineEditedDraft";
import { outlineSegments } from "./outlineSegments";
import { partKeyOf } from "./partKeyOf";
import { splitSegmentAt } from "./splitSegmentAt";

const minus = (a: Point, b: Point): Point => ({ x: a.x - b.x, y: a.y - b.y });
type Drawn = { from: Point; to: Point; handles: [Point, Point] | null };
const pointOn = ({ from, to, handles }: Drawn, t: number): Point =>
  handles ? cubicPoint(from, handles[0], handles[1], to, t) : { x: from.x + (to.x - from.x) * t, y: from.y + (to.y - from.y) * t };
const drawnOf = (draft: PieceDraft, index: number): Drawn | null => {
  const at = outlineSegments(draft)[index];
  if (!at) return null;
  return { from: at.from, to: at.segment.to, handles: at.segment.kind === "cubic" ? [at.segment.c1, at.segment.c2] : null };
};
const ROUND = (value: number) => Math.round(value * 1000) / 1000;

/**
 * A piece's outline edits with a point added on part `partKey`, `along` of the way through it (CLO's Add Point), so that the
 * outline looks exactly as before: the point sits on the part as drawn, and the two new parts keep the part's bend.
 * `base` is the piece with its points moved but no outline edits. Returns the edits unchanged for a part it cannot find.
 */
export function addedPointPlaced(base: PieceDraft, edits: PieceOutlineEdits | undefined, partKey: string, along: number): PieceOutlineEdits | undefined {
  const { segment, part } = partKeyOf(partKey);
  const segments = outlineSegments(base);
  const index = segments.findIndex((at) => at.start.name === segment);
  const edited = outlineEditedDraft(base, edits);
  const drawnIndex = (edited.partKeys ?? segments.map((at) => `${at.start.name}/0`)).indexOf(partKey);
  const [drafted, drawn] = [drawnOf(base, index), drawnOf(edited, drawnIndex)];
  if (!drafted || !drawn || !(along > 0 && along < 1)) return edits;
  const points = edits?.added?.[segment] ?? [];
  const [low, high] = [points[part - 1]?.t ?? 0, points[part]?.t ?? 1];
  const t = low + (high - low) * along;
  const onFold = segments[index].segment.onFold;
  const by = minus(pointOn(drawn, along), pointOn(drafted, t));
  const added = [...points.slice(0, part), { t: ROUND(t), by: { x: onFold ? 0 : ROUND(by.x), y: ROUND(by.y) } }, ...points.slice(part)];
  const shapes: Record<string, PartShape> = {};
  for (const [key, shape] of Object.entries(edits?.shapes ?? {})) {
    const at = partKeyOf(key);
    if (at.segment !== segment || at.part < part) shapes[key] = shape;
    else if (at.part > part) shapes[`${segment}/${at.part + 1}`] = shape;
  }
  // The two new parts as the old part drew them: a bend of their own only where the plain split of the draft differs.
  const next = { added: { ...edits?.added, [segment]: added }, shapes };
  const plain = outlineEditedDraft(base, next);
  const halves = splitSegmentAt(drawn.from, drawn.to, drawn.handles, [along]);
  halves.forEach((half, k) => {
    const key = `${segment}/${part + k}`;
    const now = drawnOf(plain, plain.partKeys?.indexOf(key) ?? -1);
    if (!now) return;
    if (!half.handles) {
      if (now.handles) shapes[key] = { kind: "line" };
      return;
    }
    const kept = now.handles && Math.hypot(...Object.values(minus(now.handles[0], half.handles[0])), ...Object.values(minus(now.handles[1], half.handles[1]))) < 1e-6;
    if (kept) return;
    const thirds = [pointOn({ ...now, handles: null }, 1 / 3), pointOn({ ...now, handles: null }, 2 / 3)];
    const [c1, c2] = [minus(half.handles[0], thirds[0]), minus(half.handles[1], thirds[1])];
    shapes[key] = { kind: "curve", c1: { x: ROUND(c1.x), y: ROUND(c1.y) }, c2: { x: ROUND(c2.x), y: ROUND(c2.y) } };
  });
  return next;
}
