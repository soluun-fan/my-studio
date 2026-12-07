import { Quaternion, Vector3 } from "three";
import type { ArmRig } from "@/types/garment3d";
import { armSegments } from "./armSegments";

const UP = new Vector3(0, 1, 0);

/** Where to draw an arm plate: a capsule matching its collider (`armPlateLimb`), centred between its ends. */
export function armPlateShape(rig: ArmRig) {
  const { from, to, startRadius } = armSegments(rig)[0];
  const axis = to.clone().sub(from);
  return {
    side: rig.side,
    position: from.clone().add(to).multiplyScalar(0.5),
    quaternion: new Quaternion().setFromUnitVectors(UP, axis.clone().normalize()),
    radius: startRadius,
    length: axis.length(),
  };
}
