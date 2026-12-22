import type { OutlineSegment, Point } from "@/types/pattern";
import { BLAZER_ALLOWANCE } from "./blazerAllowance";
import { smoothSegments } from "./smoothSegments";

/**
 * A two-piece sleeve's back seam (ALD p.26) from its top down to 14, curved out at the elbow line through `elbow`, and with a vent
 * (ALD p.129: 10 long, 2 wide on the back seam) as a step out to the hem: the seam stops 10 above 14 and the vent runs on to the hem.
 * Ends at the vent's foot (or 14), where the hem starts.
 */
export function twoPieceBackSeam(top: Point, elbow: Point, p14: Point, hasVent: boolean): OutlineSegment[] {
  if (!hasVent) return smoothSegments([top, elbow, p14], "backSeam");
  const { length, width } = BLAZER_ALLOWANCE.vent;
  const up = { x: elbow.x - p14.x, y: elbow.y - p14.y }, size = Math.hypot(up.x, up.y);
  const unit = { x: up.x / size, y: up.y / size }, out = unit.y < 0 ? { x: -unit.y, y: unit.x } : { x: unit.y, y: -unit.x };
  const ventTop = { x: p14.x + unit.x * length, y: p14.y + unit.y * length };
  return [
    ...smoothSegments([top, elbow, { ...ventTop, along: { x: -unit.x, y: -unit.y } }], "backSeam"),
    { kind: "line", to: { x: ventTop.x + out.x * width, y: ventTop.y + out.y * width }, edge: "vent", continues: true },
    { kind: "line", to: { x: p14.x + out.x * width, y: p14.y + out.y * width }, edge: "vent" },
  ];
}
