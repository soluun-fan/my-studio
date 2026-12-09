import type { Point } from "@/types/pattern";
import { DEEL_RULES } from "./deelRules";

const STEPS = 12;

/**
 * Opening of the outer front panel (энгэр), OYU 8:12–9:00: З–З1 square out from З, down from З1 to the level of C2, a
 * line from C2 back to that corner, and a curve through the point 5 cm along the corner's bisector. The curve is a
 * circular arc tangent to both lines, so it leaves З1 straight down and reaches C2 level. DECISION(D-27).
 * `room` is false when the arc does not fit between З1 and C2 (it is then made as large as fits).
 */
export function engerLine(z: Point, engerWidth: number, c2: Point): { line: Point[]; z1: Point; room: boolean } {
  const z1 = { x: z.x + engerWidth, y: z.y };
  const corner = { x: z1.x, y: c2.y };
  const wanted = DEEL_RULES.engerBisector / (Math.SQRT2 - 1);
  const fits = Math.min(c2.x - corner.x, corner.y - z1.y);
  const radius = Math.max(0, Math.min(wanted, fits));
  const centre = { x: corner.x + radius, y: corner.y - radius };
  const arc = Array.from({ length: STEPS + 1 }, (_, i) => {
    const angle = Math.PI - (Math.PI / 2) * (i / STEPS);
    return { x: centre.x + radius * Math.cos(angle), y: centre.y + radius * Math.sin(angle) };
  });
  return { line: [z, z1, ...arc, c2], z1, room: wanted <= fits };
}
