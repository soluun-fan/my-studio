import type { BodyModel } from "@/types/body";
import { girthAcross } from "./girthAcross";
import { jointAt } from "./jointAt";

/** The upper arm is measured half way from shoulder to elbow (ISO 8559-1 upper arm girth, the arm relaxed). */
const ARM_AT = 0.5;

/** Upper-arm girth (cm) of a composed body: the left arm cut square to its bone half way to the elbow. `arm`: the left arm's triangles. */
export function measureUpperArm(model: BodyModel, positions: Float64Array, arm: ArrayLike<number>): number {
  const [shoulder, elbow] = [jointAt(model, positions, "upperarm_l"), jointAt(model, positions, "lowerarm_l")];
  const axis = [0, 1, 2].map((c) => elbow[c] - shoulder[c]), length = Math.hypot(...axis);
  const middle = [0, 1, 2].map((c) => shoulder[c] + axis[c] * ARM_AT) as [number, number, number];
  return girthAcross(positions, arm, middle, axis.map((value) => value / length) as [number, number, number]) * 100;
}
