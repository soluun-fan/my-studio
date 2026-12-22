import type { DrapedGarment } from "@/types/drape";
import type { SewPath } from "@/types/sewAlong";

/** Buttons stand this far (m) out from the cloth they are sewn on. */
const PROUD = 0.006;

/**
 * Where the deel's knot buttons go (товч шилбэ): at the neck, at the энгэр's corner, under the arm where the opening meets the
 * side, and lower on that side seam. Found on the opening edge (`opening`, neck first) and the right side seam (`side`).
 */
export function sewButtons(garment: DrapedGarment, opening: SewPath, side: SewPath): [number, number, number][] {
  const point = ([part, vertex]: [number, number]) => garment.parts[part].position.slice(vertex * 3, vertex * 3 + 3) as [number, number, number];
  const out = ([x, y, z]: [number, number, number]): [number, number, number] => {
    const length = Math.hypot(x, z) || 1;
    return [x + (x / length) * PROUD, y, z + (z / length) * PROUD];
  };
  if (opening.length < 3) return [];
  const points = opening.map(point), neck = points[0], under = points.at(-1)!;
  // The corner: where the opening, having run across, turns down towards the side.
  const corner = points.find((p, k) => {
    const next = points[k + 1];
    return next && neck[0] - p[0] > 0.04 && Math.abs(next[1] - p[1]) > Math.abs(next[0] - p[0]);
  }) ?? points[Math.floor(points.length / 3)];
  const sides = side.map(point);
  const lower = sides.reduce((best, p) => (Math.abs(p[1] - (under[1] - 0.14)) < Math.abs(best[1] - (under[1] - 0.14)) ? p : best), sides[0] ?? under);
  return [neck, corner, under, lower].map(out);
}
