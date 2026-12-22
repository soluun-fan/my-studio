import { vestShape } from "@/lib/pattern/vestShape";
import type { DrapedPart } from "@/types/drape";
import type { GarmentSpec } from "@/types/pattern";

type Anchor = [number, number, number];

/** Which way round the outer front's texture runs: its left shoulder (high, far to the wearer's left) settles it. */
function faceOf(uv: number[]): 1 | -1 {
  for (let i = 0; i < uv.length; i += 2) if (uv[i + 1] > -0.06 && Math.abs(uv[i]) > 0.15) return uv[i] > 0 ? 1 : -1;
  return 1;
}

/**
 * Where the хантааз's button places (`vestShape`: the knot button inside the flap's corner, the two on the right side) lie on the
 * draped outer front (D-77): the draped point whose flat place (its texture position, metres of the piece) is nearest each one.
 * Null before the garment is draped.
 */
export function vestTrimAnchors(parts: DrapedPart[], spec: GarmentSpec): Anchor[] | null {
  const outer = parts.find(({ pieceId }) => pieceId === "vestOuterFront");
  if (!outer) return null;
  const face = faceOf(outer.uv);
  return vestShape(spec).buttons.map(({ x, y }) => {
    const u = (x / 100) * face, v = -y / 100;
    let best = 0, nearest = Infinity;
    for (let i = 0; i < outer.uv.length / 2; i++) {
      const gap = (outer.uv[i * 2] - u) ** 2 + (outer.uv[i * 2 + 1] - v) ** 2;
      if (gap < nearest) { nearest = gap; best = i; }
    }
    return [outer.position[best * 3], outer.position[best * 3 + 1], outer.position[best * 3 + 2]];
  });
}
