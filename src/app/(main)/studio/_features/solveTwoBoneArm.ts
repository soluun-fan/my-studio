import { Vector3 } from "three";

/**
 * Two-bone IK: the elbow for a shoulder joint, a wrist target and the bone lengths, bent toward `pole`
 * (law of cosines). Targets out of reach are pulled in so the arm never over-straightens.
 */
export function solveTwoBoneArm(joint: Vector3, target: Vector3, upper: number, lower: number, pole: Vector3) {
  const toTarget = target.clone().sub(joint);
  const reach = Math.min(toTarget.length(), (upper + lower) * 0.985);
  const along = toTarget.normalize();
  const wrist = joint.clone().addScaledVector(along, reach);
  const bend = pole.clone().addScaledVector(along, -pole.dot(along)).normalize();
  const cosine = Math.min(1, Math.max(-1, (upper ** 2 + reach ** 2 - lower ** 2) / (2 * upper * reach)));
  const elbow = joint.clone()
    .addScaledVector(along, upper * cosine)
    .addScaledVector(bend, upper * Math.sqrt(1 - cosine ** 2));
  return { elbow, wrist };
}
