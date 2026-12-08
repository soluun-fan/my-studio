import type { Point } from "@/types/pattern";

/**
 * The point at height `y` that lies `length` away from `from`, in the x direction `side` (+1 right, −1 left).
 * This is the book's "a line of length n from A meeting the guide line" for a horizontal guide.
 * Returns NaN coordinates when the line is too short to reach the guide; validation then fails the piece.
 */
export function pointOnLevel(from: Point, y: number, length: number, side: 1 | -1): Point {
  const dy = y - from.y;
  return { x: from.x + side * Math.sqrt(length * length - dy * dy), y };
}
