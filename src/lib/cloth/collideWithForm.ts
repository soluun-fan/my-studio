import type { ClothLimb } from "@/types/cloth";
import type { TorsoProfile } from "@/types/garment3d";
import { projectBodyCollision } from "./projectBodyCollision";
import { projectLimbCollision } from "./projectLimbCollision";

/**
 * Resolves one cloth point against the dress form and its arms, in the order the layers really lie: a sleeve
 * wraps the arm (arm last); bodice over the shoulder joint lies outside the arm's root (arm last); bodice below the
 * underarm lies between arm and body (body last). Reports which surfaces were touched, for friction.
 */
export function collideWithForm(points: Float64Array | Float32Array, i: number, body: TorsoProfile, limbs: ClothLimb[], isBodice: boolean) {
  if (!limbs.length) return { onBody: projectBodyCollision(points, i, body), onArm: false };
  const besideBody = isBodice && points[i + 1] < limbs[0].besideBodyY;
  if (besideBody) {
    const onArm = projectLimbCollision(points, i, limbs, true);
    return { onBody: projectBodyCollision(points, i, body), onArm };
  }
  const onBody = projectBodyCollision(points, i, body);
  return { onBody, onArm: projectLimbCollision(points, i, limbs, false) };
}
