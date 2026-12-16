import { reversedPath } from "@/lib/pattern/reversedPath";
import { segmentPart } from "@/lib/pattern/segmentPart";
import type { CutHalf } from "@/types/cutPiece";
import type { OutlineSegment, Point } from "@/types/pattern";
import type { OutlineAt } from "@/types/sewing";
import { outlineRuns } from "./outlineRuns";

type Ends = { from: OutlineAt; to: OutlineAt; fromPoint: Point; toPoint: Point };

/**
 * The two halves of a piece cut along a line whose ends meet its outline at `ends` (cm, the piece's own frame): the first runs
 * round the old outline from the line's first end to its last and comes back along the line; the second runs on from the last
 * end to the first and goes along the line. Both keep the outline's direction, and the cut's points are exactly shared.
 */
export function cutHalves(start: Point, outline: readonly OutlineSegment[], ends: Ends, cutPath: readonly OutlineSegment[]): [CutHalf, CutHalf] {
  const froms = outline.map((_, k) => (k === 0 ? start : outline[k - 1].to));
  // The line from exactly where it meets the outline to exactly where it leaves it.
  const along = cutPath.map((segment, k) => (k === cutPath.length - 1 ? { ...segment, to: ends.toPoint } : segment));
  const back = reversedPath(ends.fromPoint, along);
  const half = (from: OutlineAt, to: OutlineAt, fromPoint: Point, toPoint: Point, closing: OutlineSegment[]): CutHalf => {
    const runs = outlineRuns(outline.length, from, to);
    const parts = runs.map((run) => segmentPart(froms[run.segment], outline[run.segment], run.from, run.to).part);
    parts[parts.length - 1] = { ...parts[parts.length - 1], to: toPoint };
    return { start: fromPoint, outline: [...parts, ...closing], parts: [...runs, ...closing.map(() => null)], cutFrom: parts.length };
  };
  return [
    half(ends.from, ends.to, ends.fromPoint, ends.toPoint, back.path),
    half(ends.to, ends.from, ends.toPoint, ends.fromPoint, along),
  ];
}
