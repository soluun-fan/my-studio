"use client";

import { useThree } from "@react-three/fiber";
import { Vector3 } from "three";
import { armAnglesOf } from "@/lib/mannequin/armAnglesOf";
import type { ArmAngles, MannequinSettings } from "@/types/garment3d";
import type { ArmJoints } from "@/types/mannequin";
import ArmHandles from "./ArmHandles";

type ArmPose = NonNullable<MannequinSettings["armPose"]>;
type JointHandlesProps = {
  arms: ArmJoints[];
  armPose: MannequinSettings["armPose"];
  onPose: (armPose: ArmPose) => void;
};

const sideOf = (arm: ArmJoints) => (arm.side === 1 ? "left" : "right");
/** An arm's pose read off its joints, for an arm the pose it stands in put there rather than the hand. */
const anglesOfJoints = (arm: ArmJoints): ArmAngles => {
  const [joint, elbow, wrist] = [arm.joint, arm.elbow, arm.wrist].map((point) => new Vector3(...point));
  return armAnglesOf(arm.side, elbow.clone().sub(joint), wrist.sub(elbow));
};

/** CLO's joint posing in 3D: each arm's joints drawn through the cloth, dragged to pose it; the other arm keeps its pose. */
export default function JointHandles({ arms, armPose, onPose }: JointHandlesProps) {
  const get = useThree((state) => state.get);
  const anglesOf = (arm: ArmJoints) => armPose?.[sideOf(arm)] ?? anglesOfJoints(arm);
  // The camera must not turn while a joint is held (the viewer's OrbitControls are its default controls).
  const hold = (isHolding: boolean) => {
    const orbit = get().controls as { enabled: boolean } | null;
    if (orbit) orbit.enabled = !isHolding;
  };
  const pose = (moved: ArmJoints, angles: ArmAngles) => {
    const both = Object.fromEntries(arms.map((arm) => [sideOf(arm), arm === moved ? angles : anglesOf(arm)])) as ArmPose;
    onPose(both);
  };
  return (
    <group>
      {arms.map((arm) => <ArmHandles key={arm.side} arm={arm} angles={anglesOf(arm)} onHolding={hold} onPosed={(angles) => pose(arm, angles)} />)}
    </group>
  );
}
