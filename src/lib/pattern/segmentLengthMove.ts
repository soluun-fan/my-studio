import type { OutlineSegment, PieceDraft, Point } from "@/types/pattern";
import { outlineSegments } from "./outlineSegments";
import { segmentLength } from "./segmentLength";

const add = (point: Point, by: Point): Point => ({ x: point.x + by.x, y: point.y + by.y });
const times = (point: Point, k: number): Point => ({ x: point.x * k, y: point.y * k });
/** Typed lengths are met to a tenth of a millimetre; the move is kept to a hundredth of a centimetre. */
const CLOSE_CM = 0.01;
const round = (value: number) => Math.round(value * 100) / 100;

/**
 * The point move that makes outline segment `index` exactly `target` cm long (CLO's typed segment length): its end point slides
 * along the line from the start (a curve keeps its shape there, as when the point is dragged). An end on the fold stays on it, so
 * then the start moves instead; a segment along the fold lengthens along it. Returns the point's name and how far to move it
 * (cm, added to its offset), or null for a segment of no length or a length it cannot reach.
 */
export function segmentLengthMove(draft: PieceDraft, index: number, target: number): { point: string; by: Point } | null {
  const at = outlineSegments(draft)[index];
  if (!at || !(target > 0)) return null;
  const movesStart = at.end.isOnFold && !at.start.isOnFold;
  const [fixed, moving] = movesStart ? [at.end.at, at.start.at] : [at.start.at, at.end.at];
  const chord = { x: moving.x - fixed.x, y: moving.y - fixed.y };
  const span = Math.hypot(chord.x, chord.y);
  if (span < 1e-6) return null;
  const along = (movesStart ? at.start : at.end).isOnFold ? { x: 0, y: Math.sign(chord.y) || 1 } : times(chord, 1 / span);
  const lengthAfter = (d: number) => segmentLength(...shifted(at.from, at.segment, times(along, d), movesStart));
  // Secant steps from "no move" and "move by the difference": exact for a straight segment, a few steps for a curve.
  let [d0, l0] = [0, lengthAfter(0)];
  let d1 = target - l0, l1 = lengthAfter(d1);
  for (let step = 0; step < 12 && Math.abs(l1 - target) > CLOSE_CM / 10 && Math.abs(l1 - l0) > 1e-9; step++) {
    [d0, l0, d1] = [d1, l1, d1 + ((target - l1) * (d1 - d0)) / (l1 - l0)];
    l1 = lengthAfter(d1);
  }
  if (Math.abs(l1 - target) > CLOSE_CM) return null;
  const by = times(along, d1);
  return { point: (movesStart ? at.start : at.end).name, by: { x: round(by.x), y: round(by.y) } };
}

/** The segment with its start or end moved by `by`, the curve's handle beside that point going with it. */
function shifted(from: Point, segment: OutlineSegment, by: Point, movesStart: boolean): [Point, OutlineSegment] {
  if (movesStart) return [add(from, by), segment.kind === "cubic" ? { ...segment, c1: add(segment.c1, by) } : segment];
  return [from, segment.kind === "cubic" ? { ...segment, c2: add(segment.c2, by), to: add(segment.to, by) } : { ...segment, to: add(segment.to, by) }];
}
