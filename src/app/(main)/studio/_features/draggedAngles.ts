import { Vector3 } from "three";
import { armAnglesOf } from "@/lib/mannequin/armAnglesOf";
import { armFromAngles } from "@/lib/mannequin/armFromAngles";
import type { ArmAngles } from "@/types/garment3d";
import type { ArmJoints } from "@/types/mannequin";

/**
 * An arm's pose once a joint handle is dragged to `to` (world m): the elbow turns the upper arm at the shoulder and keeps the
 * elbow's bend; the wrist bends the elbow and leaves the upper arm where it is.
 */
export function draggedAngles(arm: ArmJoints, angles: ArmAngles, part: "elbow" | "wrist", to: Vector3): ArmAngles {
  const joint = new Vector3(...arm.joint);
  if (part === "elbow") {
    const along = to.clone().sub(joint);
    if (along.lengthSq() < 1e-8) return angles;
    return { ...armAnglesOf(arm.side, along, along), elbow: angles.elbow };
  }
  const { along } = armFromAngles(arm.side, angles);
  const elbow = joint.addScaledVector(along, joint.distanceTo(new Vector3(...arm.elbow)));
  const forearm = to.clone().sub(elbow);
  if (forearm.lengthSq() < 1e-8) return angles;
  return { ...angles, elbow: armAnglesOf(arm.side, along, forearm).elbow };
}
