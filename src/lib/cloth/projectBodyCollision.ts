import type { TorsoProfile } from "@/types/garment3d";
import { ellipseDepth } from "@/app/(main)/studio/_features/ellipseDepth";
import { torsoEllipseAt } from "@/app/(main)/studio/_features/torsoEllipseAt";

const CLEARANCE = 0.003;
const SLOPE_STEP = 0.001;

/** Scaled radius of (x, z) in the clearance-inflated ellipse at height y: below 1 is inside the body. */
const insideness = (body: TorsoProfile, x: number, y: number, z: number) => {
  const ellipse = torsoEllipseAt(body, y);
  return Math.sqrt((x * x) / ((ellipse.a + CLEARANCE) ** 2) + (z * z) / ((ellipseDepth(ellipse, z) + CLEARANCE) ** 2));
};

/**
 * Collision against the same lofted surface used to draw the dress form. A point inside is moved out along the
 * surface normal (onto the tangent plane at the nearest horizontal surface point), not just sideways: on the sloped
 * shoulder a sideways push would walk the cloth outward and down a little every step, sliding it off the shoulder.
 */
export function projectBodyCollision(positions: Float64Array | Float32Array, i: number, body: TorsoProfile): boolean {
  const x = positions[i], y = positions[i + 1], z = positions[i + 2];
  if (y < body.hemY - CLEARANCE || y > (body.neckTopY ?? body.neckY)) return false;
  const scaled = insideness(body, x, y, z);
  if (scaled >= 1) return false;
  const ellipse = torsoEllipseAt(body, y);
  const a = ellipse.a;
  const b = ellipseDepth(ellipse, z);
  if (scaled < 1e-9) {
    positions[i + 2] = b + CLEARANCE;
    return true;
  }
  // Surface point straight out from the axis, and the loft's normal there.
  const qx = x / scaled, qz = z / scaled;
  const above = torsoEllipseAt(body, y + SLOPE_STEP);
  const below = torsoEllipseAt(body, y - SLOPE_STEP);
  const ea = a + CLEARANCE, eb = b + CLEARANCE;
  const da = (above.a - below.a) / (2 * SLOPE_STEP);
  const db = (ellipseDepth(above, z) - ellipseDepth(below, z)) / (2 * SLOPE_STEP);
  let nx = qx / (ea * ea), nz = qz / (eb * eb);
  let ny = -((qx * qx * da) / ea ** 3 + (qz * qz * db) / eb ** 3);
  const length = Math.hypot(nx, ny, nz) || 1;
  nx /= length; ny /= length; nz /= length;
  const depth = (qx - x) * nx + (qz - z) * nz;
  let px = x + nx * depth, pz = z + nz * depth;
  const py = y + ny * depth;
  const again = insideness(body, px, py, pz);
  if (again < 1 && again > 1e-9) { px /= again; pz /= again; }
  positions[i] = px;
  positions[i + 1] = py;
  positions[i + 2] = pz;
  return true;
}
