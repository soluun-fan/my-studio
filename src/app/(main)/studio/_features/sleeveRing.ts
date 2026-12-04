import { Quaternion, Vector3 } from "three";
import type { SleeveFrame } from "./sleeveFrame";

/**
 * Point on a sleeve ring `along` metres down the axis. phi = 0 is the top (shoulder side),
 * sin(phi) > 0 faces front, matching armholeRingPoint. Slightly flatter front-to-back.
 * Past a bend, the axis follows an arc round the elbow and the ring turns with it.
 */
export function sleeveRing(frame: SleeveFrame, along: number, radius: number, phi: number): Vector3 {
  const { bend } = frame;
  let centre: Vector3;
  let up = frame.up;
  let forward = frame.forward;
  if (!bend || along <= bend.start) {
    centre = frame.origin.clone().addScaledVector(frame.direction, along);
  } else {
    const arc = Math.min(along - bend.start, bend.radius * bend.angle);
    const turned = arc / bend.radius;
    // Arc centre lies on the inner side of the bend, perpendicular to the upper axis.
    const inward = new Vector3().crossVectors(bend.axis, frame.direction).normalize();
    const pivot = frame.origin.clone().addScaledVector(frame.direction, bend.start).addScaledVector(inward, bend.radius);
    const rotation = new Quaternion().setFromAxisAngle(bend.axis, turned);
    centre = pivot.clone().addScaledVector(inward.clone().negate().applyQuaternion(rotation), bend.radius);
    const direction = frame.direction.clone().applyQuaternion(rotation);
    centre.addScaledVector(direction, along - bend.start - arc);
    up = frame.up.clone().applyQuaternion(rotation);
    forward = frame.forward.clone().applyQuaternion(rotation);
  }
  return centre.addScaledVector(up, Math.cos(phi) * radius).addScaledVector(forward, Math.sin(phi) * radius * 0.9);
}
