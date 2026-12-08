import { Vector3 } from "three";
import type { ArmRig } from "@/types/garment3d";

/** How far (radians) arms are held out while the mannequin is dressed: clear of the body, as far as a sleeve allows. */
const SPREAD = 0.87;

/** The same arm held straight and well out to the side, the way a mannequin stands while it is dressed. */
export function spreadArm({ side, joint, elbow, wrist, hand, radii }: ArmRig): ArmRig {
  const out = new Vector3(side * Math.sin(SPREAD), -Math.cos(SPREAD), 0);
  const at = (distance: number) => joint.clone().addScaledVector(out, distance);
  const upper = joint.distanceTo(elbow), lower = upper + elbow.distanceTo(wrist);
  return { side, joint, radii, elbow: at(upper), wrist: at(lower), hand: at(lower + wrist.distanceTo(hand)) };
}
