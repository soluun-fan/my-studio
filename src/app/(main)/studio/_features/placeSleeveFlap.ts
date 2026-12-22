import type { BufferAttribute, BufferGeometry } from "three";
import type { SleeveEndRig } from "./sleeveEndRig";

/** How far a cuff stands past the sleeve end at each edge vertex and how far out it flares, given how far out to the side (0 under the arm, 1 over its top) the vertex is. */
export type FlapProfile = { rows: number; lengthAt: (side: number) => number; outAt: (side: number, along: number) => number };

/**
 * Lays a cuff's mesh (`sleeveFlapGeometry`) on the sleeve end as the cloth is now (draped, or the live cloth's latest frame): from
 * each edge vertex on, the way down the sleeve (from the vertex inside it), out from the cloth along its normal turned away from
 * the arm; how far is the profile's at the vertex's side (by its distance from the body's middle, x = 0: the arm's top, where the
 * sleeve's shoulder fold runs, is furthest out). The texture layout runs on off the piece, so the cloth's weave carries on.
 * False when the sleeve is not laid out yet (the live cloth before its first frame).
 */
export function placeSleeveFlap(cloth: BufferGeometry, rig: SleeveEndRig, flap: BufferGeometry, { rows, lengthAt, outAt }: FlapProfile): boolean {
  const from = cloth.getAttribute("position"), normals = cloth.getAttribute("normal");
  const to = flap.getAttribute("position") as BufferAttribute, uv = flap.getAttribute("uv") as BufferAttribute;
  const reach = rig.vertices.map((v) => Math.abs(from.getX(v)));
  const [low, high] = [Math.min(...reach), Math.max(...reach)];
  if (!(high - low > 1e-4)) return false;
  let [cx, cy, cz] = [0, 0, 0];
  for (const v of rig.vertices) { cx += from.getX(v); cy += from.getY(v); cz += from.getZ(v); }
  [cx, cy, cz] = [cx / rig.vertices.length, cy / rig.vertices.length, cz / rig.vertices.length];
  rig.vertices.forEach((v, k) => {
    const p = [from.getX(v), from.getY(v), from.getZ(v)], q = rig.inside[k];
    const down = [p[0] - from.getX(q), p[1] - from.getY(q), p[2] - from.getZ(q)], dl = Math.hypot(...down) || 1;
    let n = [normals.getX(v), normals.getY(v), normals.getZ(v)];
    if (n[0] * (p[0] - cx) + n[1] * (p[1] - cy) + n[2] * (p[2] - cz) < 0) n = n.map((c) => -c);
    const side = (reach[k] - low) / (high - low), length = lengthAt(side);
    for (let r = 0; r < rows; r++) {
      const along = r / (rows - 1), out = outAt(side, along), at = k * rows + r;
      to.setXYZ(at, ...([0, 1, 2].map((c) => p[c] + (down[c] / dl) * length * along + n[c] * out) as [number, number, number]));
      uv.setXY(at, rig.uv[k][0] + rig.offUv[k][0] * length * along, rig.uv[k][1] + rig.offUv[k][1] * length * along);
    }
  });
  to.needsUpdate = true;
  uv.needsUpdate = true;
  flap.computeVertexNormals();
  flap.computeBoundingSphere();
  return true;
}
