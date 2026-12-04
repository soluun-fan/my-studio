import { Vector3 } from "three";
import { VIEWER } from "@/lib/constants";
import type { SleeveDims, TorsoProfile } from "@/types/garment3d";
import { torsoPoint } from "./torsoPoint";

/**
 * Sleeve axis frame. `up` points to the cap top (phi = 0), `forward` to the front (phi = PI / 2). An arm-driven
 * sleeve may `bend` at the elbow: from `start` (m along) the frame turns about `axis` on an arc of `radius`.
 */
export type SleeveFrame = {
  origin: Vector3;
  direction: Vector3;
  up: Vector3;
  forward: Vector3;
  length: number;
  bend?: { start: number; radius: number; angle: number; axis: Vector3 };
};

const toRadians = (degrees: number) => (degrees * Math.PI) / 180;

/**
 * Sleeve axis, hanging out and down from the armpit. The hang angle comes from the drafted cap height, the way
 * a real sleeve hangs: measured along the arm, shoulder tip → underarm equals the cap height, so a tall (slim)
 * cap hangs closer to the body and a flat (oversized, dropped) cap stands further out.
 * The tube's underside starts at the armpit (along = 0); `length` is the underarm seam, so the top line from
 * the shoulder tip to the hem equals the drafted sleeve length.
 */
export function sleeveFrame(profile: TorsoProfile, dims: SleeveDims, side: 1 | -1): SleeveFrame {
  const armpit = new Vector3(...torsoPoint(profile, (side * Math.PI) / 2, profile.armpitY));
  const shoulderTip = new Vector3(...torsoPoint(profile, (side * Math.PI) / 2, profile.shoulderY));
  const rise = shoulderTip.y - armpit.y;
  const reach = Math.abs(shoulderTip.x - armpit.x) * Math.sign((shoulderTip.x - armpit.x) * side);
  // rise·cos(angle) − reach·sin(angle) = cap height
  const spread = Math.hypot(rise, reach);
  const solved = Math.acos(Math.min(1, dims.capHeight / spread)) - Math.atan2(reach, rise);
  const angle = Math.min(toRadians(VIEWER.sleeveAngleMaxDeg), Math.max(toRadians(VIEWER.sleeveAngleMinDeg), solved));

  const direction = new Vector3(side * Math.sin(angle), -Math.cos(angle), 0);
  const up = new Vector3(side * Math.cos(angle), Math.sin(angle), 0);
  const origin = armpit.addScaledVector(up, dims.topRadius);
  const capAlong = shoulderTip.sub(origin).dot(direction);
  return { origin, direction, up, forward: new Vector3(0, 0, 1), length: Math.max(0.04, dims.length + capAlong) };
}
