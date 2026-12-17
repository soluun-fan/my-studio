import { Vector3 } from "three";

/** Where a joint's seam is cut: the plane through `at` square to `axis`, kept within `reach` (m) of `at`, on the points `isOn` allows. */
export type SeamCut = { at: Vector3; axis: Vector3; reach: number; isOn: (point: number) => boolean };

/** The seam lines lie this far (m) out of the surface, so the skin never covers them. */
const LIFT = 0.0007;

/**
 * Where a plane cuts a mannequin's surface, as one closed loop round the limb or trunk it crosses: the crossings of its triangles'
 * edges, put in order round `axis` and lifted just off the skin. Null if the plane misses.
 */
export function seamLoop(position: ArrayLike<number>, index: ArrayLike<number>, { at, axis, reach, isOn }: SeamCut): Vector3[] | null {
  const normal = axis.clone().normalize();
  const side = (point: number) => (position[point * 3] - at.x) * normal.x + (position[point * 3 + 1] - at.y) * normal.y + (position[point * 3 + 2] - at.z) * normal.z;
  const points: Vector3[] = [];
  for (let t = 0; t < index.length; t += 3) {
    for (let k = 0; k < 3; k++) {
      const a = index[t + k], b = index[t + ((k + 1) % 3)];
      if (a > b || !isOn(a) || !isOn(b)) continue;
      const sa = side(a), sb = side(b);
      if (sa < 0 === sb < 0) continue;
      const share = sa / (sa - sb);
      const point = new Vector3().fromArray(position, a * 3).lerp(new Vector3().fromArray(position, b * 3), share);
      if (point.distanceTo(at) < reach) points.push(point);
    }
  }
  if (points.length < 6) return null;
  const centre = points.reduce((sum, point) => sum.add(point), new Vector3()).multiplyScalar(1 / points.length);
  const across = new Vector3(1, 0, 0).cross(normal).lengthSq() > 0.1 ? new Vector3(1, 0, 0).cross(normal).normalize() : new Vector3(0, 0, 1).cross(normal).normalize();
  const up = normal.clone().cross(across);
  const angle = (point: Vector3) => { const out = point.clone().sub(centre); return Math.atan2(out.dot(up), out.dot(across)); };
  const loop = points.sort((p, q) => angle(p) - angle(q)).map((point) => point.clone().add(point.clone().sub(centre).setLength(LIFT)));
  return [...loop, loop[0]];
}
