import type { TorsoProfile } from "@/types/garment3d";
import { ellipseDepth } from "@/app/(main)/studio/_features/ellipseDepth";
import { reliefAt } from "@/app/(main)/studio/_features/reliefAt";
import { torsoEllipseAt } from "@/app/(main)/studio/_features/torsoEllipseAt";
import { pushOffRelief } from "./pushOffRelief";

/** Gap (m) the cloth keeps from the form, measured along the surface normal (its thickness plus a little air). */
const CLEARANCE = 0.003;
const SLOPE_STEP = 0.001;
/** Relief (m) below which a bump's tail is ignored and the plain cross-section is used. */
const RELIEF_MIN = 0.0002;
/** Points this far out (in scaled radius) cannot be within the clearance: skip them cheaply. */
const FAR = 1.3;

/**
 * Collision against the same lofted surface used to draw the dress form. The point's distance from the surface is
 * taken along the surface normal at the matching surface point (straight out from the axis at the same height), and
 * a point closer than the clearance (or inside) is pushed out along that normal. Measuring along the normal matters
 * on the sloped shoulder: a sideways clearance there leaves the cloth barely above the form, and a sideways push walks
 * the cloth outward and down a little every step, sliding it off the shoulder. Where the mannequin has relief (bust,
 * shoulder blades) the true surface is used instead (pushOffRelief).
 */
export function projectBodyCollision(positions: Float64Array | Float32Array, i: number, body: TorsoProfile): boolean {
  const x = positions[i], y = positions[i + 1], z = positions[i + 2];
  if (y < body.hemY - CLEARANCE || y > (body.neckTopY ?? body.neckY)) return false;
  const ellipse = torsoEllipseAt(body, y);
  const a = ellipse.a, b = ellipseDepth(ellipse, z);
  const scaled = Math.sqrt((x * x) / (a * a) + (z * z) / (b * b));
  // Relief stands out beyond the cross-section, so the quick reject leaves room for the tallest bump.
  const reach = body.relief ? body.relief.reduce((most, bump) => Math.max(most, bump.height), 0) / Math.min(a, b) : 0;
  if (scaled > FAR + reach) return false;
  if (body.relief) {
    const theta = Math.atan2(x / a, z / b);
    if (reliefAt(body, theta, y) > RELIEF_MIN) return pushOffRelief(positions, i, body, ellipse, theta, CLEARANCE);
  }
  if (scaled < 1e-9) {
    positions[i + 2] = b + CLEARANCE;
    return true;
  }
  const qx = x / scaled, qz = z / scaled;
  const above = torsoEllipseAt(body, y + SLOPE_STEP);
  const below = torsoEllipseAt(body, y - SLOPE_STEP);
  const da = (above.a - below.a) / (2 * SLOPE_STEP);
  const db = (ellipseDepth(above, z) - ellipseDepth(below, z)) / (2 * SLOPE_STEP);
  let nx = qx / (a * a), nz = qz / (b * b);
  let ny = -((qx * qx * da) / a ** 3 + (qz * qz * db) / b ** 3);
  const length = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1;
  nx /= length; ny /= length; nz /= length;
  const distance = (x - qx) * nx + (z - qz) * nz;
  if (distance >= CLEARANCE) return false;
  const push = CLEARANCE - distance;
  positions[i] = x + nx * push;
  positions[i + 1] = y + ny * push;
  positions[i + 2] = z + nz * push;
  return true;
}
