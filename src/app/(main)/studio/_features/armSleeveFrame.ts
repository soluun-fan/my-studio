import { Vector3 } from "three";
import type { ArmRig, SleeveDims, TorsoProfile } from "@/types/garment3d";
import type { SleeveFrame } from "./sleeveFrame";
import { torsoPoint } from "./torsoPoint";

/**
 * Sleeve frame on a posed mannequin arm: the sleeve shares the arm's axis (so the arm is always inside it; gravity
 * then lays the sleeve's top on the arm and lets the slack fall under it), starts level with the garment's underarm,
 * and follows the arm round the elbow on an arc no tighter than the sleeve itself, so a long sleeve never folds into
 * the forearm. `length` keeps the drafted top line from shoulder tip to hem.
 */
export function armSleeveFrame(profile: TorsoProfile, dims: SleeveDims, arm: ArmRig): SleeveFrame {
  const direction = arm.elbow.clone().sub(arm.joint).normalize();
  const sideways = new Vector3(arm.side, 0, 0);
  const up = sideways.clone().addScaledVector(direction, -sideways.dot(direction)).normalize();
  const forward = new Vector3().crossVectors(direction, up).multiplyScalar(arm.side).normalize();

  const armpit = new Vector3(...torsoPoint(profile, (arm.side * Math.PI) / 2, profile.armpitY));
  const start = armpit.clone().sub(arm.joint).dot(direction);
  const origin = arm.joint.clone().addScaledVector(direction, start);
  const shoulderTip = new Vector3(...torsoPoint(profile, (arm.side * Math.PI) / 2, profile.shoulderY));
  const capAlong = shoulderTip.sub(origin).dot(direction);
  const length = Math.max(0.04, dims.length + capAlong);

  const lower = arm.wrist.clone().sub(arm.elbow).normalize();
  const angle = Math.acos(Math.min(1, Math.max(-1, direction.dot(lower))));
  const elbowAlong = arm.joint.distanceTo(arm.elbow) - start;
  if (angle < 0.02 || elbowAlong >= length) return { origin, direction, up, forward, length };
  const radius = Math.max(dims.topRadius * 1.15, 0.05);
  const axis = new Vector3().crossVectors(direction, lower).normalize();
  const bendStart = Math.max(0.02, elbowAlong - radius * Math.tan(angle / 2));
  return { origin, direction, up, forward, length, bend: { start: bendStart, radius, angle, axis } };
}
