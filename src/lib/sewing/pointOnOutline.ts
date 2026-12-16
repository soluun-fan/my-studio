import { cutPolyline } from "@/lib/garment/cutPolyline";
import { sampleCubic } from "@/lib/pattern/sampleCubic";
import type { OutlineAt } from "@/types/sewing";
import type { OutlineSegment, Point } from "@/types/pattern";

/** Samples per curved segment: the same as the drape's edges (`pieceEdges`), so a place found here lies on them. */
const CURVE_STEPS = 48;

/**
 * The point (cm, the piece's own frame) at a place on a piece's outline: segment `at.segment`, `at.at` of the way along it by
 * length. `null` for a segment the outline does not have.
 */
export function pointOnOutline(start: Point, outline: readonly OutlineSegment[], { segment, at }: OutlineAt): Point | null {
  if (segment < 0 || segment >= outline.length) return null;
  const from = segment === 0 ? start : outline[segment - 1].to, drawn = outline[segment];
  const points = drawn.kind === "line" ? [from, drawn.to] : sampleCubic(from, drawn.c1, drawn.c2, drawn.to, CURVE_STEPS);
  const share = Math.min(1, Math.max(0, at));
  if (share <= 0) return from;
  if (share >= 1) return drawn.to;
  return cutPolyline(points, [share, 1 - share])[0].at(-1) ?? from;
}
