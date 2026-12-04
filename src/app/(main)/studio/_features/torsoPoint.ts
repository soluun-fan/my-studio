import type { TorsoProfile } from "@/types/garment3d";
import { ellipseDepth } from "./ellipseDepth";
import { torsoEllipseAt } from "./torsoEllipseAt";

/** Point on the torso surface. theta = 0 faces front (+z), +PI/2 is the body's left side (+x). */
export function torsoPoint(profile: TorsoProfile, theta: number, y: number, grow = 1): [number, number, number] {
  const ellipse = torsoEllipseAt(profile, y);
  const depth = ellipseDepth(ellipse, Math.cos(theta));
  return [ellipse.a * Math.sin(theta) * grow, y, depth * Math.cos(theta) * grow];
}
