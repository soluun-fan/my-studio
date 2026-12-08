import { Quaternion, Vector3 } from "three";
import type { ArmRig } from "@/types/garment3d";

const turned = (from: Vector3, to: Vector3, share: number) => {
  const [a, b] = [from.clone().normalize(), to.clone().normalize()];
  return a.applyQuaternion(new Quaternion().slerp(new Quaternion().setFromUnitVectors(a, b), share)).multiplyScalar(to.length());
};

/** An arm `share` (0 … 1) of the way from one pose to another: each bone turns the shortest way about its joint. */
export function moveArm(from: ArmRig, to: ArmRig, share: number): ArmRig {
  const bone = (start: "joint" | "elbow" | "wrist", end: "elbow" | "wrist" | "hand") => turned(from[end].clone().sub(from[start]), to[end].clone().sub(to[start]), share);
  const elbow = to.joint.clone().add(bone("joint", "elbow"));
  const wrist = elbow.clone().add(bone("elbow", "wrist"));
  return { side: to.side, joint: to.joint, radii: to.radii, elbow, wrist, hand: wrist.clone().add(bone("wrist", "hand")) };
}
