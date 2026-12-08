import type { ClothForm } from "@/types/cloth";
import { projectLimbCollision } from "./projectLimbCollision";
import { pushOffBody } from "./pushOffBody";

/**
 * Resolves one cloth point against the mannequin. Bodice cloth beside an arm is first brought to the body's side of it;
 * then every point is pushed off the mannequin's true surface. Reports what was touched, for friction.
 */
export function collideWithForm(points: Float64Array, i: number, { field, limbs, holdsSleeves }: ClothForm, isBodice: boolean) {
  let onArm = false;
  if (limbs.length > 0) {
    const isBeside = isBodice && points[i + 1] < limbs[0].besideBodyY;
    if (isBeside || holdsSleeves) onArm = projectLimbCollision(points, i, limbs, isBeside);
  }
  const onBody = field !== null && pushOffBody(points, i, field);
  // Sleeve cloth only ever touches arms.
  return { onBody, onArm: onArm || (onBody && !isBodice) };
}
