import { Matrix4, Quaternion, Vector3 } from "three";
import type { ArmRig } from "@/types/garment3d";

/** A unit sphere placed, turned and scaled (m) into one soft part of the hand. */
export type HandPart = { position: Vector3; quaternion: Quaternion; scale: [number, number, number] };

/**
 * A stylised dress-form hand from smooth ellipsoids only (no flat ends): a palm that tapers into the wrist, the
 * fingers as one slab curling slightly toward the palm, and a thumb on the front edge. Local y runs down the hand.
 */
export function mannequinHandParts(rig: ArmRig): HandPart[] {
  const length = rig.wrist.distanceTo(rig.hand) * 2;
  const down = rig.hand.clone().sub(rig.wrist).normalize();
  // Palm faces the body: thickness points out sideways, width front-to-back (thumb toward the front).
  const out = new Vector3(rig.side, 0, 0).addScaledVector(down, -down.x * rig.side).normalize();
  const across = new Vector3().crossVectors(down, out).normalize();
  if (across.z < 0) across.negate();
  const thick = new Vector3().crossVectors(across, down).normalize();
  const turn = (y: Vector3, x: Vector3) => {
    const xAxis = x.clone().addScaledVector(y, -x.dot(y)).normalize();
    return new Quaternion().setFromRotationMatrix(new Matrix4().makeBasis(xAxis, y, new Vector3().crossVectors(xAxis, y)));
  };
  const width = rig.radii.wrist * 1.5;
  const depth = rig.radii.wrist * 0.72;

  const curl = down.clone().addScaledVector(thick, -0.3).normalize();
  const fingersAt = rig.wrist.clone().addScaledVector(down, length * 0.5).addScaledVector(curl, length * 0.2);
  const thumbAxis = down.clone().addScaledVector(across, 0.8).addScaledVector(thick, -0.25).normalize();
  const thumbAt = rig.wrist.clone().addScaledVector(down, length * 0.2).addScaledVector(across, width * 0.55).addScaledVector(thumbAxis, length * 0.14);
  return [
    { position: rig.wrist.clone().addScaledVector(down, length * 0.06), quaternion: turn(down, across), scale: [width * 0.78, length * 0.14, depth * 1.05] },
    { position: rig.wrist.clone().addScaledVector(down, length * 0.28), quaternion: turn(down, across), scale: [width, length * 0.25, depth] },
    { position: fingersAt, quaternion: turn(curl, across), scale: [width * 0.9, length * 0.25, depth * 0.66] },
    { position: thumbAt, quaternion: turn(thumbAxis, across), scale: [rig.radii.wrist * 0.34, length * 0.17, rig.radii.wrist * 0.34] },
  ];
}
