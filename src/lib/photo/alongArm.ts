import type { PhotoShare } from "@/types/photo";

/**
 * How far along an arm (0 shoulder, 1 elbow, 2 wrist) a point dragged on the photo lies: the nearest place on the two bones.
 * `aspect` (photo width / height) makes the distances true, as shares of width and height are not the same length.
 */
export function alongArm(arm: PhotoShare[], point: PhotoShare, aspect: number): number {
  let best = { along: 0, distance: Infinity };
  for (const bone of [0, 1]) {
    const from = arm[bone], to = arm[bone + 1];
    const dx = (to.x - from.x) * aspect, dy = to.y - from.y, px = (point.x - from.x) * aspect, py = point.y - from.y;
    const t = Math.min(1, Math.max(0, (px * dx + py * dy) / (dx * dx + dy * dy || 1)));
    const distance = Math.hypot(px - dx * t, py - dy * t);
    if (distance < best.distance) best = { along: bone + t, distance };
  }
  return best.along;
}
