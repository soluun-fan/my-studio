import type { Point } from "@/types/pattern";
import { DEEL_RULES } from "./deelRules";

const STEPS = 16;

const snap = (value: number) => (Math.abs(value) < 1e-9 ? 0 : value);

const quarter = (rx: number, ry: number, from: number, to: number): Point[] =>
  Array.from({ length: STEPS + 1 }, (_, i) => {
    const angle = from + ((to - from) * i) / STEPS;
    return { x: snap(rx * Math.cos(angle)), y: snap(ry * Math.sin(angle)) };
  });

/**
 * The neck hole on the quarter block (A = (0, 0), x to the side, y down), in mm, cut with the neck template (захны
 * ухлаадасны хэв, DT9 p.25, DT11 p.98): a circle of radius neck ÷ 8 centred where the centre line meets the shoulder fold, its
 * front quarter swung out to 1 cm deeper at the centre. The swung quarter is drawn as a quarter ellipse. DECISION(D-26).
 */
export function deelNeck(neckCm: number) {
  const radius = (neckCm * 10) / DEEL_RULES.neckRadiusDivisor;
  const frontDepth = radius + DEEL_RULES.frontNeckDrop;
  return {
    radius,
    frontDepth,
    /** From the shoulder fold down to the centre line. */
    front: quarter(radius, frontDepth, 0, Math.PI / 2),
    /** From the top of the back neck (centre) down to the shoulder fold. */
    back: quarter(radius, radius, -Math.PI / 2, 0),
  };
}
