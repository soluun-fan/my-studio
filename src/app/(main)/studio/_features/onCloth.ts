import { Vector3 } from "three";
import type { ShownPiece, Vec3 } from "@/types/shaping";

/** The preview floats this far (m) off the cloth. */
const LIFT = 0.006;

/**
 * Where a pattern point (m) of a piece is on its draped cloth, lifted a little outward. A point past the piece's edge lands on the
 * nearest point of the cloth.
 */
export function onCloth({ position, uv, index }: ShownPiece): (u: number, v: number) => Vec3 {
  const corner = (i: number) => new Vector3(position[i * 3], position[i * 3 + 1], position[i * 3 + 2]);
  const middle = new Vector3();
  for (let i = 0; i < uv.length / 2; i++) middle.add(corner(i));
  middle.divideScalar(uv.length / 2 || 1);
  // Outward from the body: a front's cloth bulges towards the viewer, a back's away.
  const facing = new Vector3(0, 0, middle.z >= 0 ? 1 : -1);
  return (u, v) => {
    for (let t = 0; t < index.length; t += 3) {
      const [a, b, c] = [index[t], index[t + 1], index[t + 2]];
      const [au, av, bu, bv, cu, cv] = [uv[a * 2], uv[a * 2 + 1], uv[b * 2], uv[b * 2 + 1], uv[c * 2], uv[c * 2 + 1]];
      const area = (bv - cv) * (au - cu) + (cu - bu) * (av - cv);
      if (Math.abs(area) < 1e-12) continue;
      const wa = ((bv - cv) * (u - cu) + (cu - bu) * (v - cv)) / area, wb = ((cv - av) * (u - cu) + (au - cu) * (v - cv)) / area, wc = 1 - wa - wb;
      if (wa < -1e-6 || wb < -1e-6 || wc < -1e-6) continue;
      const [pa, pb, pc] = [corner(a), corner(b), corner(c)], normal = pb.clone().sub(pa).cross(pc.clone().sub(pa)).normalize();
      if (normal.dot(facing) < 0) normal.negate();
      return pa.multiplyScalar(wa).addScaledVector(pb, wb).addScaledVector(pc, wc).addScaledVector(normal, LIFT).toArray() as Vec3;
    }
    let nearest = 0, best = Infinity;
    for (let i = 0; i < uv.length / 2; i++) { const away = (uv[i * 2] - u) ** 2 + (uv[i * 2 + 1] - v) ** 2; if (away < best) { best = away; nearest = i; } }
    return corner(nearest).addScaledVector(facing, LIFT).toArray() as Vec3;
  };
}
