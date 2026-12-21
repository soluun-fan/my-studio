import type { Vec3 } from "@/types/shaping";

/**
 * Cloth pushed like clay (D-69): every point of `from` moved by `move` (m) times a smooth falloff of its distance to `grab`, full at
 * the grabbed point and nothing from `radius` (m) on, written into `into`. A preview only: no physics, the drape follows.
 */
export function clayDeform(from: ArrayLike<number>, into: { [index: number]: number; length: number }, grab: Vec3, move: Vec3, radius: number): void {
  const reach = radius * radius;
  for (let i = 0; i + 2 < from.length; i += 3) {
    const dx = from[i] - grab[0], dy = from[i + 1] - grab[1], dz = from[i + 2] - grab[2];
    const near = (dx * dx + dy * dy + dz * dz) / reach;
    const weight = near >= 1 ? 0 : (1 - near) * (1 - near);
    into[i] = from[i] + move[0] * weight;
    into[i + 1] = from[i + 1] + move[1] * weight;
    into[i + 2] = from[i + 2] + move[2] * weight;
  }
}
