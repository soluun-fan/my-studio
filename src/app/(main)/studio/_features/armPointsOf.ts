import { Vector3 } from "three";
import { armFromAngles } from "@/lib/mannequin/armFromAngles";
import type { ArmAngles } from "@/types/garment3d";
import type { ArmJoints } from "@/types/mannequin";

/** Where an arm's shoulder, elbow and wrist go in a hand pose (world m), its bones kept their length: what a dragged handle previews. */
export function armPointsOf(arm: ArmJoints, angles: ArmAngles): [Vector3, Vector3, Vector3] {
  const joint = new Vector3(...arm.joint);
  const { along, forearm } = armFromAngles(arm.side, angles);
  const elbow = joint.clone().addScaledVector(along, joint.distanceTo(new Vector3(...arm.elbow)));
  const wrist = elbow.clone().addScaledVector(forearm, new Vector3(...arm.elbow).distanceTo(new Vector3(...arm.wrist)));
  return [joint, elbow, wrist];
}
