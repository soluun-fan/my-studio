import type { GrainConstraints } from "@/types/drape";

/**
 * Cloth resists being squashed far less than being stretched: past the slightest compression it buckles out of plane
 * (Choi & Ko 2002), which is what makes wrinkles. Shortening along a grain is this many times softer than stretching.
 */
const COMPRESSION_SOFTNESS = 50;

/**
 * Projects triangle t's grain constraints: weft stretch |u| and warp stretch |v| (u, v = the deformed triangle's
 * F·(1, 0) and F·(0, 1)), then shear (the cosine between them, 0 when they cross square as cut). `toFlat` eases the
 * targets from the arranged shape to the flat pattern while the garment is sewn. With `isLimit` it instead enforces the
 * lock-up stretch along each grain, hard. The triangle is measured once and its three constraints share that measurement (a
 * block-diagonal step); stretch gradients are n·d, so |∇C|² is just d². Each constraint carries the force it has taken up this
 * substep (XPBD's λ, in `grain.held`) from pass to pass, so more passes converge on the fabric's own stiffness, not a stiffer one.
 */
export function solveGrain(p: Float64Array, w: Float64Array, grain: GrainConstraints, t: number, toFlat: number, inverseStep: number, isLimit: boolean) {
  const { triangles, restInverse: d, compliance, start, limit, held: lambdas } = grain;
  const a = triangles[t * 3] * 3, b = triangles[t * 3 + 1] * 3, c = triangles[t * 3 + 2] * 3;
  const d00 = d[t * 4], d01 = d[t * 4 + 1], d10 = d[t * 4 + 2], d11 = d[t * 4 + 3];
  const wa = w[a / 3], wb = w[b / 3], wc = w[c / 3];
  const e1x = p[b] - p[a], e1y = p[b + 1] - p[a + 1], e1z = p[b + 2] - p[a + 2];
  const e2x = p[c] - p[a], e2y = p[c + 1] - p[a + 1], e2z = p[c + 2] - p[a + 2];
  const ux = e1x * d00 + e2x * d10, uy = e1y * d00 + e2y * d10, uz = e1z * d00 + e2z * d10;
  const vx = e1x * d01 + e2x * d11, vy = e1y * d01 + e2y * d11, vz = e1z * d01 + e2z * d11;
  const lu = Math.sqrt(ux * ux + uy * uy + uz * uz) || 1e-12, lv = Math.sqrt(vx * vx + vy * vy + vz * vz) || 1e-12;

  if (isLimit) {
    // Most triangles are inside their lock-up stretch: leave before any of the work below.
    const weft = start[t * 3] + (1 - start[t * 3]) * toFlat, warp = start[t * 3 + 1] + (1 - start[t * 3 + 1]) * toFlat;
    if (lu - weft * limit[t * 2] <= 0 && lv - warp * limit[t * 2 + 1] <= 0) return;
  }

  for (let axis = 0; axis < 2; axis++) {
    const length = axis === 0 ? lu : lv;
    const target = start[t * 3 + axis] + (1 - start[t * 3 + axis]) * toFlat;
    const value = length - target * (isLimit ? limit[t * 2 + axis] : 1);
    if (isLimit && value <= 0) continue;
    const k1 = axis === 0 ? d00 : d01, k2 = axis === 0 ? d10 : d11, k0 = -k1 - k2;
    const held = isLimit ? 0 : lambdas[t * 3 + axis];
    // λ < 0 pulls (stretched), λ > 0 pushes (squashed): the side it is on picks the stiffness, as the energy's two halves do.
    const isSquashed = held !== 0 ? held > 0 : value < 0;
    const softness = isLimit ? 0 : compliance[t * 3 + axis] * inverseStep * (isSquashed ? COMPRESSION_SOFTNESS : 1);
    const denominator = wa * k0 * k0 + wb * k1 * k1 + wc * k2 * k2 + softness;
    if (denominator < 1e-20) continue;
    let change = (-value - softness * held) / denominator;
    // Crossing from pull to push (or back) stops at zero; the next pass carries on with the other side's stiffness.
    if (held !== 0 && (held + change) * held < 0) change = -held;
    if (!isLimit) lambdas[t * 3 + axis] = held + change;
    const lambda = change / length;
    const nx = (axis === 0 ? ux : vx) * lambda, ny = (axis === 0 ? uy : vy) * lambda, nz = (axis === 0 ? uz : vz) * lambda;
    p[a] += wa * k0 * nx; p[a + 1] += wa * k0 * ny; p[a + 2] += wa * k0 * nz;
    p[b] += wb * k1 * nx; p[b + 1] += wb * k1 * ny; p[b + 2] += wb * k1 * nz;
    p[c] += wc * k2 * nx; p[c + 1] += wc * k2 * ny; p[c + 2] += wc * k2 * nz;
  }
  if (isLimit) return;

  const cosine = (ux * vx + uy * vy + uz * vz) / (lu * lv);
  // ∂cos/∂u and ∂cos/∂v, then the corner gradients through d.
  const gux = (vx / lv - (cosine * ux) / lu) / lu, guy = (vy / lv - (cosine * uy) / lu) / lu, guz = (vz / lv - (cosine * uz) / lu) / lu;
  const gvx = (ux / lu - (cosine * vx) / lv) / lv, gvy = (uy / lu - (cosine * vy) / lv) / lv, gvz = (uz / lu - (cosine * vz) / lv) / lv;
  const g1x = gux * d00 + gvx * d01, g1y = guy * d00 + gvy * d01, g1z = guz * d00 + gvz * d01;
  const g2x = gux * d10 + gvx * d11, g2y = guy * d10 + gvy * d11, g2z = guz * d10 + gvz * d11;
  const g0x = -g1x - g2x, g0y = -g1y - g2y, g0z = -g1z - g2z;
  const denominator = wa * (g0x * g0x + g0y * g0y + g0z * g0z) + wb * (g1x * g1x + g1y * g1y + g1z * g1z)
    + wc * (g2x * g2x + g2y * g2y + g2z * g2z) + compliance[t * 3 + 2] * inverseStep;
  if (denominator < 1e-20) return;
  const shearHeld = lambdas[t * 3 + 2];
  const lambda = (-(cosine - start[t * 3 + 2] * (1 - toFlat)) - compliance[t * 3 + 2] * inverseStep * shearHeld) / denominator;
  lambdas[t * 3 + 2] = shearHeld + lambda;
  p[a] += wa * lambda * g0x; p[a + 1] += wa * lambda * g0y; p[a + 2] += wa * lambda * g0z;
  p[b] += wb * lambda * g1x; p[b + 1] += wb * lambda * g1y; p[b + 2] += wb * lambda * g1z;
  p[c] += wc * lambda * g2x; p[c + 1] += wc * lambda * g2y; p[c + 2] += wc * lambda * g2z;
}
