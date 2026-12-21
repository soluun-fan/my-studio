import type { PhotoShare } from "@/types/photo";

/** The point `along` an arm (shoulder, elbow, wrist): 0 at the shoulder, 1 at the elbow, 2 at the wrist. */
export function pointOnArm(arm: PhotoShare[], along: number): PhotoShare {
  const clamped = Math.min(2, Math.max(0, along)), bone = Math.min(1, Math.floor(clamped)), t = clamped - bone;
  const [from, to] = [arm[bone], arm[bone + 1]];
  return { x: from.x + (to.x - from.x) * t, y: from.y + (to.y - from.y) * t };
}
