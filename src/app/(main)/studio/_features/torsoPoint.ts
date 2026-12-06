import type { TorsoProfile } from "@/types/garment3d";
import { ellipseDepth } from "./ellipseDepth";
import { reliefAt } from "./reliefAt";
import { torsoEllipseAt } from "./torsoEllipseAt";

/**
 * Point on the torso surface. theta = 0 faces front (+z), +PI/2 is the body's left side (+x). The mannequin's relief
 * (bust, shoulder blades) stands out along the cross-section's outward normal.
 */
export function torsoPoint(profile: TorsoProfile, theta: number, y: number, grow = 1): [number, number, number] {
  const ellipse = torsoEllipseAt(profile, y);
  const depth = ellipseDepth(ellipse, Math.cos(theta));
  const x = ellipse.a * Math.sin(theta), z = depth * Math.cos(theta);
  const relief = reliefAt(profile, theta, y);
  if (relief === 0) return [x * grow, y, z * grow];
  // Outward normal of the cross-section ellipse at theta.
  const nx = Math.sin(theta) / ellipse.a, nz = Math.cos(theta) / depth;
  const length = Math.hypot(nx, nz) || 1;
  return [(x + (relief * nx) / length) * grow, y, (z + (relief * nz) / length) * grow];
}
