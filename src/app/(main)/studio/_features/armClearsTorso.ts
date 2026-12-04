import type { Vector3 } from "three";
import type { TorsoProfile } from "@/types/garment3d";
import { ellipseDepth } from "./ellipseDepth";
import { torsoEllipseAt } from "./torsoEllipseAt";

const SAMPLES = 16;

/**
 * True when a limb segment (radius `radius`, from `from` to `to`) keeps at least `gap` metres from the torso,
 * room for a layer or two of cloth between arm and body. The first `skip` share of the segment is not checked
 * (the shoulder ball sits inside the body by design).
 */
export function armClearsTorso(profile: TorsoProfile, from: Vector3, to: Vector3, radius: number, gap: number, skip = 0): boolean {
  for (let i = 0; i <= SAMPLES; i++) {
    const t = skip + ((1 - skip) * i) / SAMPLES;
    const x = from.x + (to.x - from.x) * t;
    const y = from.y + (to.y - from.y) * t;
    const z = from.z + (to.z - from.z) * t;
    if (y < profile.hemY || y > profile.shoulderY) continue;
    const ellipse = torsoEllipseAt(profile, y);
    const margin = radius + gap;
    if ((x / (ellipse.a + margin)) ** 2 + (z / (ellipseDepth(ellipse, z) + margin)) ** 2 < 1) return false;
  }
  return true;
}
