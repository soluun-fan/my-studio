import type { DrapeState } from "@/types/drape";

const GRAVITY = 9.81;
/** Height (m) of the slices the garment is weighed in, as `hangingLoad`. */
const SLICE = 0.02;

/** The pull (N/m) down the cloth at each height: the weight of all cloth below, over the width of body cloth carrying it. */
function hangingPull({ positions: p, inverseMass, isBodice, grain: { triangles, restInverse: d } }: Pick<DrapeState, "positions" | "inverseMass" | "isBodice" | "grain">) {
  let bottom = Infinity, top = -Infinity;
  for (let i = 1; i < p.length; i += 3) [bottom, top] = [Math.min(bottom, p[i]), Math.max(top, p[i])];
  const slices = Math.max(1, Math.ceil((top - bottom) / SLICE));
  const sliceOf = (height: number) => Math.min(slices - 1, Math.max(0, Math.floor((height - bottom) / SLICE)));
  const weight = new Float64Array(slices), carrying = new Float64Array(slices);
  inverseMass.forEach((inverse, v) => { if (inverse > 0) weight[sliceOf(p[v * 3 + 1])] += GRAVITY / inverse; });
  const hasTrunk = isBodice.includes(1);
  for (let t = 0; t < triangles.length / 3; t++) {
    const points = [triangles[t * 3], triangles[t * 3 + 1], triangles[t * 3 + 2]];
    if (hasTrunk && !points.every((v) => isBodice[v])) continue;
    carrying[sliceOf(points.reduce((sum, v) => sum + p[v * 3 + 1], 0) / 3)] += 0.5 / Math.abs(d[t * 4] * d[t * 4 + 3] - d[t * 4 + 1] * d[t * 4 + 2]);
  }
  const pull = new Float64Array(slices);
  for (let s = 0, below = 0; s < slices; s++) {
    below += weight[s];
    pull[s] = (below * SLICE) / Math.max(carrying[s], SLICE * SLICE);
  }
  return (height: number) => pull[sliceOf(height)];
}

/**
 * Strain and stress of the cloth at each particle in any direction (plan H1), the mean of the triangles round it.
 * Along the grain the solver stretches hanging cloth far more than real cloth (poplin 2–6 % against its 1.2 % lock-up), so
 * there the stretch is taken from statics instead: the weight of the cloth below, carried by the width of the body cloth, over
 * the warp's stiffness. Across the grain (round the body) and in shear the solver's own shape is read, as `clothTightness` does.
 * `strain`: the larger principal stretch (0.05 = 5 % longer than cut, bias included). `stress`: the larger principal membrane
 * tension (N/m) from weft tension (stretch up to the lock-up limit over the solver's compliance, so ribs, elastic and double
 * plies count as themselves), the hanging pull down the warp, and shear. Cloth carries no push: shorter than cut is no tension.
 */
export function clothStrainStress(state: Pick<DrapeState, "positions" | "inverseMass" | "isBodice" | "grain">) {
  const { positions: p, inverseMass, grain: { triangles, restInverse: d, compliance, limit } } = state;
  const pullAt = hangingPull(state);
  const count = inverseMass.length, strain = new Float32Array(count), stress = new Float32Array(count), seen = new Uint8Array(count);
  for (let t = 0; t < triangles.length / 3; t++) {
    const [a, b, c] = [triangles[t * 3] * 3, triangles[t * 3 + 1] * 3, triangles[t * 3 + 2] * 3];
    const column = (k1: number, k2: number) => [0, 1, 2].map((k) => (p[b + k] - p[a + k]) * k1 + (p[c + k] - p[a + k]) * k2);
    const u = column(d[t * 4], d[t * 4 + 2]), v = column(d[t * 4 + 1], d[t * 4 + 3]);
    const lu = Math.hypot(...u), lv = Math.hypot(...v), cosine = (u[0] * v[0] + u[1] * v[1] + u[2] * v[2]) / (lu * lv || 1);
    const area = 0.5 / Math.abs(d[t * 4] * d[t * 4 + 3] - d[t * 4 + 1] * d[t * 4 + 2]);
    const stiffness = [0, 1, 2].map((k) => 1 / (compliance[t * 3 + k] * area));
    const pull = pullAt((p[a + 1] + p[b + 1] + p[c + 1]) / 3);
    const warpStretch = 1 + Math.min(pull / stiffness[1], limit[t * 2 + 1] - 1);
    // Principal stretch of the weft and (statics) warp at the solver's shear angle: √ of FᵀF's larger eigenvalue.
    const uu = lu * lu, vv = warpStretch * warpStretch, uv = lu * warpStretch * cosine;
    const largest = (uu + vv) / 2 + Math.sqrt(((uu - vv) / 2) ** 2 + uv * uv);
    const weft = Math.min(Math.max(0, lu - 1), limit[t * 2] - 1) * stiffness[0], shear = cosine * stiffness[2];
    const tension = Math.max(0, (weft + pull) / 2 + Math.sqrt(((weft - pull) / 2) ** 2 + shear * shear));
    for (const corner of [a, b, c]) {
      strain[corner / 3] += Math.sqrt(largest) - 1;
      stress[corner / 3] += tension;
      seen[corner / 3]++;
    }
  }
  for (let point = 0; point < count; point++) {
    strain[point] = Math.max(0, strain[point] / (seen[point] || 1));
    stress[point] /= seen[point] || 1;
  }
  return { strain, stress };
}
