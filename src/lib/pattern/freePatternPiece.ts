import type { FreePiece } from "@/types/freePiece";
import type { PatternPiece, Point } from "@/types/pattern";
import { finishPiece } from "./finishPiece";
import { flattenOutline } from "./flattenOutline";

/** The grain line's half length (cm) on a drawn piece, or less on a small one. */
const GRAIN_HALF_CM = 12;

/**
 * A piece drawn by hand as a finished pattern piece (seam and cut lines, allowance all round) lying where it was drawn: its
 * outline is in sheet cm, so its origin is its cut box's corner. The grain line crosses its middle at `grainAngle` from the
 * sheet's vertical; its label sits there too. No notches or measured dimensions until the user adds them.
 */
export function freePatternPiece(free: FreePiece): PatternPiece {
  const { points } = flattenOutline(free.start, free.outline);
  const xs = points.map(({ x }) => x), ys = points.map(({ y }) => y);
  const middle: Point = { x: (Math.min(...xs) + Math.max(...xs)) / 2, y: (Math.min(...ys) + Math.max(...ys)) / 2 };
  const half = Math.min(GRAIN_HALF_CM, (Math.max(...ys) - Math.min(...ys)) * 0.35);
  const angle = (free.grainAngle * Math.PI) / 180;
  const along = { x: Math.sin(angle) * half, y: Math.cos(angle) * half };
  const piece = finishPiece({
    id: free.id, name: free.name, cut: free.cut, start: free.start, outline: free.outline, notches: [], dimensions: [],
    grainline: { from: { x: middle.x - along.x, y: middle.y - along.y }, to: { x: middle.x + along.x, y: middle.y + along.y } },
    labelAt: middle,
  }, free.allowance);
  return { ...piece, origin: { x: piece.bounds.minX, y: piece.bounds.minY } };
}
