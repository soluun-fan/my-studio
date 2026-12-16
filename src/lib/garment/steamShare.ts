import type { SteamSpot } from "@/types/layers";
import type { Point } from "@/types/pattern";

/**
 * The size (share, 1 = as cut) steam leaves the cloth at a point of its pattern (cm, the piece's 2D frame) (D7, CLO's Steam): each spot's percent in full out to
 * its hardness × radius, fading straight to none at its radius; spots that overlap multiply. 1 exactly where no spot reaches.
 */
export function steamShare(spots: SteamSpot[], { x, y }: Point): number {
  let share = 1;
  for (const { at, radius, percent, hardness } of spots) {
    const distance = Math.hypot(x - at.x, y - at.y);
    if (distance >= radius) continue;
    const full = hardness * radius;
    const reach = distance <= full ? 1 : (radius - distance) / (radius - full);
    share *= 1 + (percent / 100 - 1) * reach;
  }
  return share;
}
