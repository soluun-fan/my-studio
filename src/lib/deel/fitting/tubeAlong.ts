import type { Ring } from "@/types/deelFitting";

type Vec = [number, number, number];

const sub = (a: Vec, b: Vec): Vec => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const length = (a: Vec) => Math.hypot(a[0], a[1], a[2]);
const scale = (a: Vec, s: number): Vec => [a[0] * s, a[1] * s, a[2] * s];
const cross = (a: Vec, b: Vec): Vec => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const unit = (a: Vec): Vec => scale(a, 1 / (length(a) || 1));
/** Share of the tube's length over which a bend is rounded, so rings turn gradually instead of folding at a corner. */
const ROUNDING = 0.08;

/**
 * Rings of a round tube along a polyline (a sleeve from the shoulder line down an arm): `samples` rings spaced evenly
 * along it, each of `segments` points, its radius blended between the radii given at the path's points. Each ring faces
 * the path's direction taken across a short stretch, so bends (shoulder into arm) are rounded. Arms hang across +z, so
 * +z is the reference that keeps the rings from twisting.
 */
export function tubeAlong(path: Vec[], radii: number[], samples: number, segments: number): Ring[] {
  const lengths = path.slice(1).map((p, i) => length(sub(p, path[i])));
  const total = lengths.reduce((sum, value) => sum + value, 0);
  const at = (distance: number): { centre: Vec; radius: number } => {
    let along = Math.min(total, Math.max(0, distance));
    let i = 0;
    while (i < lengths.length - 1 && along > lengths[i]) along -= lengths[i++];
    const t = lengths[i] ? Math.min(1, along / lengths[i]) : 0;
    return {
      centre: [0, 1, 2].map((a) => path[i][a] + (path[i + 1][a] - path[i][a]) * t) as Vec,
      radius: radii[i] + (radii[i + 1] - radii[i]) * t,
    };
  };
  const reach = total * ROUNDING;
  const rings: Ring[] = [];
  for (let s = 0; s < samples; s++) {
    const distance = (total * s) / (samples - 1);
    const { centre, radius } = at(distance);
    const tangent = unit(sub(at(distance + reach).centre, at(distance - reach).centre));
    const u = unit(cross(tangent, [0, 0, 1]));
    const v = cross(tangent, u);
    rings.push(
      Array.from({ length: segments }, (_, k) => {
        const angle = (2 * Math.PI * k) / segments;
        return [0, 1, 2].map((a) => centre[a] + radius * (Math.cos(angle) * u[a] + Math.sin(angle) * v[a])) as Vec;
      }),
    );
  }
  return rings;
}
