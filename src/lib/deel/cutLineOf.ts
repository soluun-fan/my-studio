import type { Point } from "@/types/pattern";
import { offsetPolygon } from "@/lib/pattern/offsetPolygon";
import { removeOffsetLoops } from "@/lib/dress/geometry/removeOffsetLoops";

/**
 * Cutting line of a piece drawn the way the deel draft runs (counter-clockwise on screen: down the centre, along the
 * hem, up the side). `allowances[i]` is for the edge net[i] → net[i + 1]; 0 keeps a fold edge on the net line.
 * `offsetPolygon` wants the other winding, so the polygon and its edge list are reversed first.
 */
export function cutLineOf(net: Point[], allowances: number[]): Point[] {
  const count = net.length;
  const reversed = [...net].reverse();
  const reversedAllowances = reversed.map((_, j) => allowances[(count - 2 - j + count) % count]);
  return removeOffsetLoops(offsetPolygon(reversed, reversedAllowances));
}
