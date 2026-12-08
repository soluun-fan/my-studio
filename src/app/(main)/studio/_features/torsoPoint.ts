import type { TorsoProfile } from "@/types/garment3d";
import { torsoEllipseAt } from "./torsoEllipseAt";

/** Point on the garment's torso surface. theta = 0 faces front (+z), +PI/2 is the body's left side (+x). */
export function torsoPoint(profile: TorsoProfile, theta: number, y: number, grow = 1): [number, number, number] {
  const { a, b } = torsoEllipseAt(profile, y);
  return [a * Math.sin(theta) * grow, y, b * Math.cos(theta) * grow];
}
