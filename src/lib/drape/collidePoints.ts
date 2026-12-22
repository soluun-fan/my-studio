import type { DrapeState } from "@/types/drape";

/** A point already this far through another part of the cloth is left alone: snapping it across would tangle more. */
const DEEPEST = 0.012;
/** How far outside a triangle's edges (barycentric) its contact still holds, so points can't slip between two. */
const EDGE_MARGIN = 0.05;
/** An outer-layer point this far inside a lower layer is still put back outside it (D3); farther, it is somewhere else. */
const LAYER_DEEPEST = 0.03;

/**
 * Cloth-on-cloth contact (point against triangle, Bridson et al. 2002 as a position constraint): a point closer than
 * the contact distance to a triangle of another part of the cloth is held that far off it, on the side it was on
 * before this substep. The correction is shared with the triangle's corners by inverse mass, so momentum is kept.
 * Looks only at the pairs `listNearCloth` found. This keeps a sleeve from passing through the body panel and folds from passing through each other.
 * Layers (D3, `contact.layers`): a point of a higher layer than the triangle is held on its outside (the garment's triangles face
 * away from the body), wherever it was; crossed through, it alone is put back, so the lower layer stays. Extra thickness widens
 * the distance by both pieces' own.
 */
export function collidePoints({ positions: p, previous: q, inverseMass: w, contact }: DrapeState) {
  const { distance, tangled, touched, near, triangles, layers } = contact;
  for (let pair = 0; pair < near.pointCount; pair += 2) {
    const v = near.points[pair], t = near.points[pair + 1], i = v * 3, wv = w[v];
    const ia = triangles[t], ib = triangles[t + 1], ic = triangles[t + 2];
    const triangleLayer = layers ? Math.max(layers.layer[ia], layers.layer[ib], layers.layer[ic]) : 0;
    // A lower layer's point under a higher layer's triangle is left to the higher layer's points: which way that triangle faces is
    // not known for a piece that is not sewn, and holding the point on its old side would fight the layers. A belt's way is known: held in.
    const belt = layers?.belt, isBelt = belt !== undefined && belt[ia] === 1 && belt[ib] === 1 && belt[ic] === 1;
    // A sleeve meets a belt as cloth of one layer, on the side it is on: it may hang outside it on an arm, or lie under it against the body.
    const isSleeve = belt !== undefined && (belt[v] === 2 ? isBelt : belt[v] === 1 && (belt[ia] === 2 || belt[ib] === 2 || belt[ic] === 2));
    const isUnderBelt = isBelt && !isSleeve && layers !== undefined && layers.layer[v] < triangleLayer;
    if (layers && !isSleeve && !isUnderBelt && layers.layer[v] < triangleLayer) continue;
    const isOuter = layers !== undefined && !isSleeve && layers.layer[v] > triangleLayer;
    if (wv === 0 || (!isOuter && !isUnderBelt && (tangled[v] || tangled[ia] || tangled[ib] || tangled[ic]))) continue;
    const apart = layers ? distance + layers.extra[v] + (layers.extra[ia] + layers.extra[ib] + layers.extra[ic]) / 3 : distance;
    const a = ia * 3, b = ib * 3, c = ic * 3;
    const e1x = p[b] - p[a], e1y = p[b + 1] - p[a + 1], e1z = p[b + 2] - p[a + 2];
    const e2x = p[c] - p[a], e2y = p[c + 1] - p[a + 1], e2z = p[c + 2] - p[a + 2];
    let nx = e1y * e2z - e1z * e2y, ny = e1z * e2x - e1x * e2z, nz = e1x * e2y - e1y * e2x;
    const length = Math.sqrt(nx * nx + ny * ny + nz * nz);
    if (length < 1e-12) continue;
    nx /= length; ny /= length; nz /= length;
    const px = p[i] - p[a], py = p[i + 1] - p[a + 1], pz = p[i + 2] - p[a + 2];
    const gap = px * nx + py * ny + pz * nz;
    const before = (q[i] - q[a]) * nx + (q[i + 1] - q[a + 1]) * ny + (q[i + 2] - q[a + 2]) * nz;
    const side = isUnderBelt ? -1 : isOuter || before >= 0 ? 1 : -1;
    const depth = apart - side * gap;
    if (depth <= 0 || side * gap < -(isOuter || isUnderBelt ? LAYER_DEEPEST : DEEPEST)) continue;
    const d00 = e1x * e1x + e1y * e1y + e1z * e1z, d01 = e1x * e2x + e1y * e2y + e1z * e2z;
    const d11 = e2x * e2x + e2y * e2y + e2z * e2z;
    const d20 = px * e1x + py * e1y + pz * e1z, d21 = px * e2x + py * e2y + pz * e2z;
    const denominator = d00 * d11 - d01 * d01;
    const bb = (d11 * d20 - d01 * d21) / denominator, bc = (d00 * d21 - d01 * d20) / denominator, ba = 1 - bb - bc;
    if (ba < -EDGE_MARGIN || bb < -EDGE_MARGIN || bc < -EDGE_MARGIN) continue;
    touched[v] = touched[ia] = touched[ib] = touched[ic] = 1;
    // Crossed to the wrong side of a lower layer, the outer point alone goes back: the piece under it stays where it is.
    const under = isOuter && gap < 0 ? 0 : 1;
    const wa = w[ia] * ba * ba * under, wb = w[ib] * bb * bb * under, wc = w[ic] * bc * bc * under;
    const lambda = (side * depth) / (wv + wa + wb + wc);
    p[i] += nx * wv * lambda; p[i + 1] += ny * wv * lambda; p[i + 2] += nz * wv * lambda;
    const push = (j: number, share: number) => { p[j] -= nx * share; p[j + 1] -= ny * share; p[j + 2] -= nz * share; };
    push(a, w[ia] * ba * under * lambda); push(b, w[ib] * bb * under * lambda); push(c, w[ic] * bc * under * lambda);
  }
}
