import type { BufferGeometry } from "three";

/**
 * A sleeve's free end, ready to grow a cuff from: its edge vertices in order of the segments (`pairs`, into `vertices`), each with a
 * vertex `inside` it, about `INSIDE_M` up the sleeve on the flat piece, so the way down the sleeve can be read off the cloth as it
 * hangs, and its place on the flat piece (`uv`) with the way off the piece there (`offUv`, unit).
 */
export type SleeveEndRig = { vertices: number[]; inside: number[]; uv: [number, number][]; offUv: [number, number][]; pairs: [number, number][] };

/** How far (m) up the sleeve, on the flat piece, its way down is read from. */
const INSIDE_M = 0.03;

/** The rig of a piece's free edges (`userData.copies`, the lip `clothGeometry` builds); null when it has none or no layout. */
export function sleeveEndRig(geometry: BufferGeometry): SleeveEndRig | null {
  const uv = geometry.getAttribute("uv"), copies = (geometry.userData as { copies?: Uint32Array; count?: number }).copies;
  if (!uv || !copies || copies.length < 4) return null;
  const count = Math.min((geometry.userData as { count?: number }).count ?? uv.count, uv.count);
  const slot = new Map<number, number>(), vertices: number[] = [], pairs: [number, number][] = [];
  const slotOf = (v: number) => { if (!slot.has(v)) { slot.set(v, vertices.length); vertices.push(v); } return slot.get(v)!; };
  for (let e = 0; e + 3 < copies.length; e += 4) pairs.push([slotOf(copies[e]), slotOf(copies[e + 1])]);
  let [cu, cv] = [0, 0];
  for (let k = 0; k < count; k++) { cu += uv.getX(k); cv += uv.getY(k); }
  [cu, cv] = [cu / count, cv / count];
  // Each edge vertex's way off the piece: the mean of its segments' normals in the layout, turned away from the piece's middle.
  const off = vertices.map((): [number, number] => [0, 0]);
  for (const [a, b] of pairs) {
    const [ua, va, ub, vb] = [uv.getX(vertices[a]), uv.getY(vertices[a]), uv.getX(vertices[b]), uv.getY(vertices[b])];
    let [nu, nv] = [vb - va, -(ub - ua)];
    if (nu * ((ua + ub) / 2 - cu) + nv * ((va + vb) / 2 - cv) < 0) [nu, nv] = [-nu, -nv];
    for (const k of [a, b]) { off[k][0] += nu; off[k][1] += nv; }
  }
  const offUv = off.map(([u, v]): [number, number] => { const length = Math.hypot(u, v) || 1; return [u / length, v / length]; });
  const uvs = vertices.map((v): [number, number] => [uv.getX(v), uv.getY(v)]);
  const inside = vertices.map((_, k) => {
    const [tu, tv] = [uvs[k][0] - offUv[k][0] * INSIDE_M, uvs[k][1] - offUv[k][1] * INSIDE_M];
    let best = vertices[k], bestGap = Infinity;
    for (let j = 0; j < count; j++) {
      const gap = (uv.getX(j) - tu) ** 2 + (uv.getY(j) - tv) ** 2;
      if (gap < bestGap) [best, bestGap] = [j, gap];
    }
    return best;
  });
  return { vertices, inside, uv: uvs, offUv, pairs };
}
