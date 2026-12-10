import type { MannequinGender } from "@/types/garment3d";
import type { LadderRung } from "@/types/photo";
import type { Measurements } from "@/types/pattern";
import { fitFigure } from "./fitFigure";

/** The skeleton bones that start at each rung's joint (`joint-l-shoulder`, `-upper-leg`, `-knee`, `-ankle` in the body file). */
const BONES: Record<LadderRung, [string, string]> = {
  shoulder: ["upperarm_l", "upperarm_r"], hipJoint: ["thigh_l", "thigh_r"], knee: ["calf_l", "calf_r"], ankle: ["foot_l", "foot_r"],
};

export type FigureLadder = { rungs: Record<LadderRung, number>; waistY: number; floorY: number };

/** Heights (m, studio frame) of the ladder's joints on the figure fitted to these measurements: the body the mannequin is made of. */
export function figureLadder(measurements: Measurements, gender: MannequinGender): FigureLadder {
  const body = fitFigure(measurements, gender);
  const heightOf = ([left, right]: [string, string]) => (body.joint(left).y + body.joint(right).y) / 2;
  const rungs = Object.fromEntries(Object.entries(BONES).map(([rung, bones]) => [rung, heightOf(bones)])) as Record<LadderRung, number>;
  return { rungs, waistY: body.landmarks.waistY, floorY: body.landmarks.floorY };
}
