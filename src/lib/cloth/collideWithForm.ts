import type { ClothForm } from "@/types/cloth";
import { projectLimbCollision } from "./projectLimbCollision";
import { pushOffBody } from "./pushOffBody";

/** Cloth lying on the floor keeps its thickness off it. */
const FLOOR = 0.002;
/** An arm starts to part sleeve from body at the underarm, fully only this far (m) below it: at a sharp line a point would jump for ever. */
const PARTING = 0.01;

/**
 * Resolves one cloth point against the mannequin. Bodice cloth beside an arm is first brought to the body's side of it;
 * then every point is pushed off the mannequin's true surface. Reports what was touched, for friction.
 */
export function collideWithForm(points: Float64Array, i: number, { field, limbs, holdsSleeves, floorY = 0 }: ClothForm, isBodice: boolean, before = points, canWedge = false) {
  let onArm = false;
  if (limbs.length > 0) {
    const isBeside = isBodice && points[i + 1] < limbs[0].besideBodyY;
    const x = points[i], y = points[i + 1], z = points[i + 2], share = holdsSleeves ? 1 : (limbs[0].besideBodyY - y) / PARTING;
    if (isBeside || holdsSleeves) onArm = projectLimbCollision(points, i, limbs, isBeside);
    if (onArm && share < 1) {
      points[i] = x + (points[i] - x) * share; points[i + 1] = y + (points[i + 1] - y) * share; points[i + 2] = z + (points[i + 2] - z) * share;
    }
  }
  const onFloor = points[i + 1] < floorY + FLOOR;
  if (onFloor) points[i + 1] = floorY + FLOOR;
  const onBody = (field !== null && pushOffBody(points, i, field, before, canWedge)) || onFloor;
  // Sleeve cloth only ever touches arms.
  return { onBody, onArm: onArm || (onBody && !isBodice) };
}
