import { Vector3 } from "three";
import type { Vec3 } from "@/types/shaping";

/**
 * Directions round an axis through `centre`: how far round a point is (`turnOf`, 0–1 of a full turn), how far along the axis (m),
 * and the way straight out from the axis to it. Round the upright, turn 0 faces the viewer (+z) and grows towards +x.
 */
export function ringFrame(centre: Vec3, along: Vec3) {
  const middle = new Vector3(...centre), axis = new Vector3(...along).normalize();
  const front = new Vector3(0, 0, 1).addScaledVector(axis, -axis.z);
  if (front.lengthSq() < 1e-4) front.set(1, 0, 0).addScaledVector(axis, -axis.x);
  front.normalize();
  const side = new Vector3().crossVectors(front, axis).normalize();
  // For a ring hanging straight down, `side` is +x, as the garment's own left.
  if (side.x < 0) side.negate();
  const from = (point: Vec3) => new Vector3(...point).sub(middle);
  return {
    alongOf: (point: Vec3) => from(point).dot(axis),
    turnOf: (point: Vec3) => { const away = from(point), turn = Math.atan2(away.dot(side), away.dot(front)) / (2 * Math.PI); return turn < 0 ? turn + 1 : turn; },
    outOf: (point: Vec3) => { const away = from(point), out = away.addScaledVector(axis, -away.dot(axis)); const radius = out.length(); return { radius, out: radius > 1e-6 ? out.divideScalar(radius) : front.clone() }; },
  };
}
