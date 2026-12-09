import type { Point } from "@/types/pattern";
import { DEEL_RULES } from "./deelRules";

const STEPS = 12;

type SideInput = { c2: Point; flareHem: Point; b: Point; waistY: number; hipY: number; fitted: boolean };

/**
 * Side seam from C2 to the hem, in mm (OYU 5:03–6:43). `flareHem` is the hem point 7 cm out from the A1 line.
 * The hem meets the side seam at 90° (OYU 5:39–5:54): the hem corner is the foot of the square from B onto the side line,
 * so the hem B–H is straight and square to the seam. DECISION(D-28).
 * Fitted waist (OYU 6:05–6:43): 1 cm in at the waist, then a curve that runs back onto the side line at the hip line.
 * DECISION(D-28), TODO(pattern-maker).
 */
export function deelSideSeam({ c2, flareHem, b, waistY, hipY, fitted }: SideInput) {
  const length = Math.hypot(flareHem.x - c2.x, flareHem.y - c2.y);
  const along = { x: (flareHem.x - c2.x) / length, y: (flareHem.y - c2.y) / length };
  const t = (b.x - c2.x) * along.x + (b.y - c2.y) * along.y;
  const hem = { x: c2.x + along.x * t, y: c2.y + along.y * t };
  const atLevel = (y: number): Point => ({ x: c2.x + ((y - c2.y) / along.y) * along.x, y });
  const hip = atLevel(hipY);
  if (!fitted) return { seam: [c2, hem], hem, hipWidth: hip.x };

  const waist = { x: atLevel(waistY).x - DEEL_RULES.fittedWaistIn, y: waistY };
  const control = atLevel((waistY + hipY) / 2);
  const curve = Array.from({ length: STEPS + 1 }, (_, i) => {
    const s = i / STEPS;
    const a = (1 - s) * (1 - s);
    const m = 2 * (1 - s) * s;
    const z = s * s;
    return { x: a * waist.x + m * control.x + z * hip.x, y: a * waist.y + m * control.y + z * hip.y };
  });
  return { seam: [c2, ...curve, hem], hem, hipWidth: hip.x };
}
