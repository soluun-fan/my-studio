import type { Point } from "@/types/pattern";
import { DEEL_RULES } from "./deelRules";

const STEPS = 8;
const DIP = 3;

const unit = (x: number, y: number): Point => {
  const length = Math.hypot(x, y);
  return { x: x / length, y: y / length };
};

const hermite = (from: Point, to: Point, startDir: Point, endDir: Point): Point[] => {
  const span = Math.hypot(to.x - from.x, to.y - from.y);
  return Array.from({ length: STEPS + 1 }, (_, i) => {
    const t = i / STEPS;
    const h00 = 2 * t ** 3 - 3 * t ** 2 + 1, h10 = t ** 3 - 2 * t ** 2 + t, h01 = -2 * t ** 3 + 3 * t ** 2, h11 = t ** 3 - t ** 2;
    return {
      x: h00 * from.x + h10 * span * startDir.x + h01 * to.x + h11 * span * endDir.x,
      y: h00 * from.y + h10 * span * startDir.y + h01 * to.y + h11 * span * endDir.y,
    };
  });
};

/**
 * Opening of the outer front panel (энгэр), DT9 p.25, DT11 p.97: З–З1 = neck ÷ 4 + 2 cm square out from З; the chord З1–C2
 * is divided in four and the curve passes 4.5, 7 and 5 cm off it at the quarter points, towards the centre and hem. It leaves
 * З1 square to З–З1 and meets C2 square to the side line. The smooth curve through those points is a Hermite spline.
 * DECISION(D-27). `room` is false when the curve crosses the centre line or dips more than 3 mm below C2.
 */
export function engerLine(z: Point, neckCm: number, c2: Point): { line: Point[]; z1: Point; room: boolean } {
  const z1 = { x: z.x + (neckCm * 10) / 4 + DEEL_RULES.engerWidthAdd, y: z.y };
  const chord = unit(c2.x - z1.x, c2.y - z1.y);
  const normal = { x: -chord.y, y: chord.x };
  const span = Math.hypot(c2.x - z1.x, c2.y - z1.y);
  const marks = DEEL_RULES.engerOffsets.map((offset, k) => {
    const along = (span * (k + 1)) / 4;
    return { x: z1.x + chord.x * along + normal.x * offset, y: z1.y + chord.y * along + normal.y * offset };
  });
  const through = [z1, ...marks, c2];
  const directions = through.map((point, k) => {
    if (k === 0) return { x: 0, y: 1 };
    if (k === through.length - 1) return { x: 1, y: 0 };
    return unit(through[k + 1].x - through[k - 1].x, through[k + 1].y - through[k - 1].y);
  });
  const curve = through.slice(1).flatMap((point, k) => hermite(through[k], point, directions[k], directions[k + 1]).slice(k === 0 ? 0 : 1));
  const room = curve.every((point) => point.x > z.x && point.y <= c2.y + DIP);
  return { line: [z, ...curve], z1, room };
}
