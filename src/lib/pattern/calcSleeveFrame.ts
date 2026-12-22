import type { BlazerBlock, SleeveFrame } from "@/types/blazer";
import type { Point } from "@/types/pattern";

/**
 * DECISION(D-68): the two-piece cuff size of ALD p.13 is not in our chart (`measurements.md` has no such column): 14 cm across the
 * sleeve's hem line 10–14, a hem about 28 round. TODO(pattern-maker): the chart's value by size.
 */
const CUFF_CM = 14;
/** ALD p.26 by size: what is added to C–FP and B–BP (sizes up to 14, 16–22, 24–30), and the outer seams' curve at the elbow (up to 14, 16–20, 22–26). */
const EASE = { front: [1, 1.25, 1.5], back: [0.8, 1, 1.2] };
const ELBOW_OUT = [2.3, 2.3, 2.5, 2.7];

/** Walks a polyline from its start down to the level `y`: the length walked and the point reached. */
const toLevel = (points: Point[], y: number): { length: number; at: Point } => {
  let length = 0;
  for (let i = 1; i < points.length; i++) {
    const [from, to] = [points[i - 1], points[i]], step = Math.hypot(to.x - from.x, to.y - from.y);
    if ((from.y - y) * (to.y - y) <= 0 && from.y !== to.y) {
      const t = (y - from.y) / (to.y - from.y);
      return { length: length + step * t, at: { x: from.x + (to.x - from.x) * t, y } };
    }
    length += step;
  }
  return { length, at: points[points.length - 1] };
};
const lengthOf = (points: Point[]) => points.slice(1).reduce((sum, point, i) => sum + Math.hypot(point.x - points[i].x, point.y - points[i].y), 0);

/**
 * The two-piece sleeve's frame (ALD p.26) fitted to the blazer's armscye. `back`: the back armscye from the shoulder point B (13) to
 * the underarm A (29); `front`: the front's from C (28) to A, both in block cm with y down. 0–1 = armscye/3, 1–2 = (0–1)/3 + 1,
 * 0–3 = (0–1)/4, measured up from the underarm line 0. On the body, F is 0–3 above E and FP level with it on the front armscye, BP
 * 0–2 above D on the back; 3–4 = curve C–FP + 1, 4–5 = curve B–BP + 0.8 (more for larger sizes), 0–6 = A–E, 6–17 = A–BP + 0.5.
 * VERIFY (D-68): D and E are read as the feet of the width lines on the armscye line (8 and 23), the frame as rising from 0 to the top
 * line 1 (so 1–10 is the sleeve length from the head's top), 7 2 above 0 and 17 on the line from 2.
 */
export function calcSleeveFrame(block: BlazerBlock, back: Point[], front: Point[], sleeveLength: number, isEasy: boolean): SleeveFrame {
  const armscye = lengthOf(back) + lengthOf(front), underarm = armscye / 3;
  const backPitch = (2 * underarm) / 3 - 1, frontPitch = underarm / 4; // 0–2 and 0–3
  const group = block.size < 15 ? 0 : block.size < 23 ? 1 : 2;
  const toFp = toLevel(front, block.armscyeY - frontPitch), toBp = toLevel(back, block.armscyeY - backPitch);
  const y3 = underarm - frontPitch, y2 = underarm - backPitch;
  const p4 = { x: Math.sqrt((toFp.length + EASE.front[group]) ** 2 - y3 ** 2), y: 0 };
  const p5 = { x: p4.x + Math.sqrt((toBp.length + EASE.back[group]) ** 2 - y2 ** 2), y: y2 };
  const p6 = { x: block.p23.x - block.p29.x, y: underarm };
  const aToBp = Math.hypot(block.p29.x - toBp.at.x, block.p29.y - toBp.at.y) + 0.5;
  const p17 = { x: p6.x + Math.sqrt(aToBp ** 2 - (underarm - y2) ** 2), y: y2 };
  const y7 = underarm - 2, length = sleeveLength;
  return {
    underarm, y2, y3, y7, length, elbowY: (y7 + length) / 2, // 7–15 = (7–10)/2
    p4, p5, p6, p17, p14: { x: Math.sqrt(CUFF_CM ** 2 - 9), y: length - 3 }, // 10–13 = 3; 10–14 = cuff, to the line from 13
    elbowIn: isEasy ? 1 : 2, elbowOut: ELBOW_OUT[block.sizeGroup], backPitch, frontPitch,
  };
}
