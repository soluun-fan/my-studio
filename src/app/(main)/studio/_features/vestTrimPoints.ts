import { vestShape } from "@/lib/pattern/vestShape";
import type { GarmentSpec } from "@/types/pattern";

/** Which way round the outer front's texture runs: its left shoulder (high, far to the wearer's left) settles it. */
function faceOf(uv: number[]): 1 | -1 {
  for (let i = 0; i < uv.length; i += 2) if (uv[i + 1] > -0.06 && Math.abs(uv[i]) > 0.15) return uv[i] > 0 ? 1 : -1;
  return 1;
}

/**
 * The outer front's points nearest the хантааз's button places (`vestShape`: the knot button inside the flap's corner, the two on
 * the right side, D-99), found by their flat place (texture position, metres of the piece): the same points on the finished drape
 * and on the live cloth, as both are cut from the one pattern.
 */
export function vestTrimPoints(uv: number[], spec: GarmentSpec): number[] {
  const face = faceOf(uv);
  return vestShape(spec).buttons.map(({ x, y }) => {
    const u = (x / 100) * face, v = -y / 100;
    let best = 0, nearest = Infinity;
    for (let i = 0; i < uv.length / 2; i++) {
      const gap = (uv[i * 2] - u) ** 2 + (uv[i * 2 + 1] - v) ** 2;
      if (gap < nearest) { nearest = gap; best = i; }
    }
    return best;
  });
}
