import type { DrapeState } from "@/types/drape";

/** A pair already this far through each other is left alone, as in `collidePoints`: snapping it across would tangle more. */
const DEEPEST = 0.012;
/** Below this sine of the angle between them (squared) two edges run side by side, and points against triangles hold them apart. */
const PARALLEL = 0.01;

/**
 * Cloth-on-cloth contact, edge against edge (Bridson et al. 2002 as a position constraint): two sheets can pass through each other
 * with every point clear of every triangle, where the edges of two folds cross like scissor blades. Two edges closer than the contact
 * distance are held that far apart along their common normal, on the side they were on before this substep. The correction is
 * shared by inverse mass, so momentum is kept. Looks only at the pairs `listNearCloth` found.
 */
export function collideEdges({ positions: p, previous: q, inverseMass: w, contact }: DrapeState) {
  const { distance, tangled, touched, edges, near, layers } = contact;
  for (let pair = 0; pair < near.edgeCount; pair += 2) {
    const ia = edges.a[near.edges[pair]], ib = edges.b[near.edges[pair]], ic = edges.a[near.edges[pair + 1]], id = edges.b[near.edges[pair + 1]];
    if (tangled[ia] || tangled[ib] || tangled[ic] || tangled[id]) continue;
    // Edges of two layers are kept apart by the outer layer's points (`collidePoints`), which know the right side.
    // A sleeve and a belt meet as one layer: the sleeve hangs beside the belt, not under it (`ClothLayers.belt`).
    const belt = layers?.belt, isSleeveOnBelt = belt !== undefined && belt[ia] + belt[ib] + belt[ic] + belt[id] === 6 && belt[ia] === belt[ib] && belt[ic] === belt[id];
    if (layers && !isSleeveOnBelt && Math.max(layers.layer[ia], layers.layer[ib]) !== Math.max(layers.layer[ic], layers.layer[id])) continue;
    const a = ia * 3, b = ib * 3, c = ic * 3, d = id * 3;
    const ux = p[b] - p[a], uy = p[b + 1] - p[a + 1], uz = p[b + 2] - p[a + 2];
    const vx = p[d] - p[c], vy = p[d + 1] - p[c + 1], vz = p[d + 2] - p[c + 2];
    const rx = p[c] - p[a], ry = p[c + 1] - p[a + 1], rz = p[c + 2] - p[a + 2];
    let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
    const cross = nx * nx + ny * ny + nz * nz;
    if (cross < PARALLEL * (ux * ux + uy * uy + uz * uz) * (vx * vx + vy * vy + vz * vz)) continue;
    // Where along each edge the lines they lie on pass closest.
    const s = ((ry * vz - rz * vy) * nx + (rz * vx - rx * vz) * ny + (rx * vy - ry * vx) * nz) / cross;
    const t = ((ry * uz - rz * uy) * nx + (rz * ux - rx * uz) * ny + (rx * uy - ry * ux) * nz) / cross;
    if (!(s >= 0 && s <= 1 && t >= 0 && t <= 1)) continue;
    const length = Math.sqrt(cross);
    nx /= length; ny /= length; nz /= length;
    const was = (k: number) => q[c + k] * (1 - t) + q[d + k] * t - q[a + k] * (1 - s) - q[b + k] * s;
    const side = was(0) * nx + was(1) * ny + was(2) * nz >= 0 ? 1 : -1;
    const gap = side * (rx * nx + ry * ny + rz * nz);
    // Pieces made thicker (D3) are held that much farther apart.
    const apart = layers ? distance + (layers.extra[ia] + layers.extra[ib] + layers.extra[ic] + layers.extra[id]) / 2 : distance;
    if (gap >= apart || gap < -DEEPEST) continue;
    const wa = w[ia] * (1 - s), wb = w[ib] * s, wc = w[ic] * (1 - t), wd = w[id] * t;
    const total = wa * (1 - s) + wb * s + wc * (1 - t) + wd * t;
    if (total === 0) continue;
    touched[ia] = touched[ib] = touched[ic] = touched[id] = 1;
    const lambda = (side * (apart - gap)) / total;
    const push = (i: number, share: number) => { p[i] += nx * share; p[i + 1] += ny * share; p[i + 2] += nz * share; };
    push(a, -wa * lambda); push(b, -wb * lambda); push(c, wc * lambda); push(d, wd * lambda);
  }
}
