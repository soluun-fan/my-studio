import type { CutRegion, SurfacePatch, SurfacePoint } from "@/types/flatten";
import { CuttableMesh } from "./CuttableMesh";
import { insertSurfacePoint } from "./insertSurfacePoint";
import { loopSides } from "./loopSides";
import { traceSurfaceLine } from "./traceSurfaceLine";

/** Surface area of a set of triangles. */
function areaOf(mesh: CuttableMesh, triangles: Set<number>): number {
  let sum = 0;
  for (const t of triangles) {
    const [a, b, c] = mesh.corners(t).map((p) => mesh.point(p));
    const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
    sum += Math.hypot(u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]) / 2;
  }
  return sum;
}

/**
 * Cuts a region out of a surface along a closed loop drawn with the 3D pen (plan B14): `loop` is the pen points in order
 * (at least three; the last joins the first), each line between them following the surface (`traceSurfaceLine`). The
 * region is the side that holds `inside` (a point on the surface, given the same way), or without it the smaller side.
 * The surface is not changed. The result is ready for `flattenPatch`.
 */
export function cutRegion(surface: SurfacePatch, loop: SurfacePoint[], inside?: SurfacePoint): CutRegion {
  if (loop.length < 3) throw new Error("A pen loop needs at least three points.");
  const mesh = new CuttableMesh(surface);
  const pens = loop.map((point) => insertSurfacePoint(mesh, surface, point));
  const ring: number[] = [];
  pens.forEach((from, k) => {
    const to = pens[(k + 1) % pens.length];
    if (from !== to) ring.push(...traceSurfaceLine(mesh, from, to).slice(0, -1));
  });
  const { left, right } = loopSides(mesh, ring);
  const inLeft = inside !== undefined && [...left].some((t) => mesh.origin[t] === inside.triangle);
  const inRight = inside !== undefined && [...right].some((t) => mesh.origin[t] === inside.triangle);
  const useLeft = inLeft !== inRight ? inLeft : areaOf(mesh, left) <= areaOf(mesh, right);
  const chosen = useLeft ? left : right;
  // The rim runs counter-clockwise round the region seen from outside: as the loop round its left side, reversed round its right.
  const rim = useLeft ? ring : [...ring].reverse();
  const index = new Map<number, number>();
  const positions: number[] = [], triangles: number[] = [];
  const indexOf = (point: number) => {
    let found = index.get(point);
    if (found === undefined) {
      found = index.size;
      index.set(point, found);
      positions.push(...mesh.point(point));
    }
    return found;
  };
  for (const t of [...chosen].sort((a, b) => a - b)) triangles.push(...mesh.corners(t).map(indexOf));
  return {
    patch: { positions: Float64Array.from(positions), triangles: Uint32Array.from(triangles) },
    boundary: rim.map(indexOf),
    corners: pens.map(indexOf),
  };
}
