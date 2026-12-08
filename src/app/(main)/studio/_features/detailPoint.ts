import { Vector3 } from "three";
import type { DrapedGarment } from "@/types/drape";

/** The close-up looks a little beside the middle (m), clear of a centre seam. */
const BESIDE = 0.05;

/** The garment's front surface at height y, where the fabric close-up looks; null when there is no cloth there yet. */
export function detailPoint(garment: DrapedGarment | null, y: number): Vector3 | null {
  let best: Vector3 | null = null, nearest = Infinity;
  for (const { position } of garment?.parts ?? []) {
    for (let i = 0; i < position.length; i += 3) {
      if (position[i + 2] < 0) continue;
      const away = Math.hypot(position[i] - BESIDE, position[i + 1] - y);
      if (away < nearest) { nearest = away; best = new Vector3().fromArray(position, i); }
    }
  }
  return best;
}
