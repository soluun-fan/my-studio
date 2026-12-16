import type { ClothSurface } from "./drapedTopstitch";

/** The triangle of a cloth piece (its three corners and weights) whose texture place holds (u, v), or null when it is off the piece. */
export function locateOnCloth(surface: ClothSurface, u: number, v: number): { corners: [number, number, number]; weights: [number, number, number] } | null {
  const { uv, index, count } = surface;
  for (let t = 0; t + 2 < index.length; t += 3) {
    const a = index[t], b = index[t + 1], c = index[t + 2];
    if (a >= count || b >= count || c >= count) continue;
    const ax = uv[a * 2], ay = uv[a * 2 + 1], bx = uv[b * 2], by = uv[b * 2 + 1], cx = uv[c * 2], cy = uv[c * 2 + 1];
    if (u < Math.min(ax, bx, cx) - 1e-9 || u > Math.max(ax, bx, cx) + 1e-9 || v < Math.min(ay, by, cy) - 1e-9 || v > Math.max(ay, by, cy) + 1e-9) continue;
    const d = (by - cy) * (ax - cx) + (cx - bx) * (ay - cy);
    if (Math.abs(d) < 1e-14) continue;
    const wa = ((by - cy) * (u - cx) + (cx - bx) * (v - cy)) / d, wb = ((cy - ay) * (u - cx) + (ax - cx) * (v - cy)) / d;
    if (wa >= -1e-9 && wb >= -1e-9 && wa + wb <= 1 + 1e-9) return { corners: [a, b, c], weights: [wa, wb, 1 - wa - wb] };
  }
  return null;
}
