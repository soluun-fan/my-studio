import type { Ellipse, TorsoProfile } from "@/types/garment3d";
import { ellipseDepth } from "./ellipseDepth";
import { reliefAt } from "./reliefAt";

/**
 * Point on the torso surface at angle `theta` of the cross-section `ellipse` taken at height `y`. The mannequin's relief
 * (bust, shoulder blades) stands out along the cross-section's outward normal. Callers that walk round the body at one
 * height work the cross-section out once (`torsoEllipseAt`) and pass it in.
 */
export function torsoPointOn(profile: TorsoProfile, ellipse: Ellipse, theta: number, y: number, grow = 1): [number, number, number] {
  const sin = Math.sin(theta), cos = Math.cos(theta);
  const depth = ellipseDepth(ellipse, cos);
  const x = ellipse.a * sin, z = depth * cos;
  const relief = reliefAt(profile, theta, y);
  if (relief === 0) return [x * grow, y, z * grow];
  const nx = sin / ellipse.a, nz = cos / depth;
  const length = Math.hypot(nx, nz) || 1;
  return [(x + (relief * nx) / length) * grow, y, (z + (relief * nz) / length) * grow];
}
