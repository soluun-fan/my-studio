import type { MannequinGender } from "@/types/garment3d";
import type { LadderRung } from "@/types/photo";
import type { Measurements } from "@/types/pattern";
import { fitFigure } from "./fitFigure";

/** The skeleton bones that start at each rung's joint (`joint-l-shoulder`, `-upper-leg`, `-knee`, `-ankle` in the body file). */
const BONES: Record<LadderRung, [string, string]> = {
  shoulder: ["upperarm_l", "upperarm_r"], hipJoint: ["thigh_l", "thigh_r"], knee: ["calf_l", "calf_r"], ankle: ["foot_l", "foot_r"],
};

/**
 * `arm`: lengths (m) of the upper arm (shoulder joint to elbow) and forearm (elbow to wrist), the mean of both arms; `shoulderOut`:
 * how far (m) each shoulder joint sits out from the body's centre, under the shoulder point a deel's sleeve is measured over.
 */
export type FigureLadder = { rungs: Record<LadderRung, number>; waistY: number; floorY: number; arm: { upper: number; fore: number }; shoulderOut: number };

/** Heights (m, studio frame) of the ladder's joints and the arms' lengths on the figure fitted to these measurements: the body the mannequin is made of. */
export function figureLadder(measurements: Measurements, gender: MannequinGender): FigureLadder {
  const body = fitFigure(measurements, gender);
  const heightOf = ([left, right]: [string, string]) => (body.joint(left).y + body.joint(right).y) / 2;
  const rungs = Object.fromEntries(Object.entries(BONES).map(([rung, bones]) => [rung, heightOf(bones)])) as Record<LadderRung, number>;
  const boneLength = (from: string, to: string) => body.joint(from).distanceTo(body.joint(to));
  const arm = {
    upper: (boneLength("upperarm_l", "lowerarm_l") + boneLength("upperarm_r", "lowerarm_r")) / 2,
    fore: (boneLength("lowerarm_l", "hand_l") + boneLength("lowerarm_r", "hand_r")) / 2,
  };
  const shoulderOut = (Math.abs(body.joint("upperarm_l").x) + Math.abs(body.joint("upperarm_r").x)) / 2;
  return { rungs, waistY: body.landmarks.waistY, floorY: body.landmarks.floorY, arm, shoulderOut };
}
