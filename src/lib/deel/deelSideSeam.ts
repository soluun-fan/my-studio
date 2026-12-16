import type { Point } from "@/types/pattern";
import { DEEL_RULES } from "./deelRules";

const STEPS = 12;

type SideInput = { c2: Point; flareX: number; b: Point; waistY: number; hipY: number; fitted: boolean };

const cubic = (p0: Point, p1: Point, p2: Point, p3: Point): Point[] =>
  Array.from({ length: STEPS + 1 }, (_, i) => {
    const t = i / STEPS, s = 1 - t;
    const a = s ** 3, b = 3 * s * s * t, c = 3 * s * t * t, d = t ** 3;
    return { x: a * p0.x + b * p1.x + c * p2.x + d * p3.x, y: a * p0.y + b * p1.y + c * p2.y + d * p3.y };
  });

/**
 * Side seam from C2 to the hem and the hem from B, in mm (DT9 p.25, DT11 p.97). `flareX` is the hem point flared out from the
 * A1 line; the side seam ends 1.5 cm above the hem line there (H). The hem runs straight from B to the middle of its width and
 * then curves up to H, drawn with the proportions of the curve in DT11 Fig. 2.1.1. DECISION(D-28).
 * Fitted waist (option, Oyunjargal Dash video 6:05–6:43, not in the textbooks): 1 cm in at the waist, then a curve that runs
 * back onto the side line at the hip line. DECISION(D-28), TODO(pattern-maker).
 */
export function deelSideSeam({ c2, flareX, b, waistY, hipY, fitted }: SideInput) {
  const hem = { x: flareX, y: b.y - DEEL_RULES.hemRise };
  const middle = { x: flareX / 2, y: b.y };
  const hemLine = [b, ...cubic(middle, middle, { x: hem.x - 0.12 * (hem.x - middle.x), y: b.y - 0.49 * DEEL_RULES.hemRise }, hem)];
  const atLevel = (y: number): Point => ({ x: c2.x + ((hem.x - c2.x) * (y - c2.y)) / (hem.y - c2.y), y });
  const hip = atLevel(hipY);
  if (!fitted) return { seam: [c2, hem], hem, hemLine, hipWidth: hip.x };

  const waist = { x: atLevel(waistY).x - DEEL_RULES.fittedWaistIn, y: waistY };
  const control = atLevel((waistY + hipY) / 2);
  const curve = Array.from({ length: STEPS + 1 }, (_, i) => {
    const s = i / STEPS;
    const a = (1 - s) * (1 - s);
    const m = 2 * (1 - s) * s;
    const z = s * s;
    return { x: a * waist.x + m * control.x + z * hip.x, y: a * waist.y + m * control.y + z * hip.y };
  });
  return { seam: [c2, ...curve, hem], hem, hemLine, hipWidth: hip.x };
}
