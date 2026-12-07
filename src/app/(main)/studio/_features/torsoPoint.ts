import type { TorsoProfile } from "@/types/garment3d";
import { torsoEllipseAt } from "./torsoEllipseAt";
import { torsoPointOn } from "./torsoPointOn";

/** Point on the torso surface. theta = 0 faces front (+z), +PI/2 is the body's left side (+x). */
export function torsoPoint(profile: TorsoProfile, theta: number, y: number, grow = 1): [number, number, number] {
  return torsoPointOn(profile, torsoEllipseAt(profile, y), theta, y, grow);
}
