import type { ClothLimb } from "@/types/cloth";

const CLEARANCE = 0.006;
/** Rounding slack on the squared quick reject: points this clearly outside need no exact distance. */
const SURELY = 1 + 1e-9;

/**
 * Pushes a cloth point out of the mannequin's limbs (tapered capsules). Sleeve cloth surrounds the arm, so it is
 * pushed straight out from the limb's axis, and so is the bodice over the shoulder. Lower down, bodice cloth
 * (`isBodice`) lies between arm and body, so it is pushed out on the body's side of the arm, never round the outside.
 */
export function projectLimbCollision(points: Float64Array | Float32Array, i: number, limbs: ClothLimb[], isBodice: boolean): boolean {
  let moved = false;
  for (const limb of limbs) {
    const ex = limb.bx - limb.ax, ey = limb.by - limb.ay, ez = limb.bz - limb.az;
    const lengthSq = ex * ex + ey * ey + ez * ez;
    const t = Math.min(1, Math.max(0, ((points[i] - limb.ax) * ex + (points[i + 1] - limb.ay) * ey + (points[i + 2] - limb.az) * ez) / lengthSq));
    const cx = limb.ax + ex * t, cy = limb.ay + ey * t, cz = limb.az + ez * t;
    let nx = points[i] - cx, ny = points[i + 1] - cy, nz = points[i + 2] - cz;
    const radius = limb.ra + (limb.rb - limb.ra) * t + CLEARANCE;
    if (nx * nx + ny * ny + nz * nz > radius * radius * SURELY) continue;
    const distance = Math.hypot(nx, ny, nz);
    if (distance >= radius) continue;
    if (distance < 1e-9) { nx = -cx; ny = 0; nz = -cz; }
    if (isBodice && points[i + 1] < limb.besideBodyY) {
      // Mirror the push onto the body side of the limb.
      const inward = Math.hypot(cx, cz) || 1;
      const ix = -cx / inward, iz = -cz / inward;
      const facing = nx * ix + nz * iz;
      if (facing < 0) { nx -= 2 * facing * ix; nz -= 2 * facing * iz; }
    }
    const length = Math.hypot(nx, ny, nz) || 1;
    points[i] = cx + (nx / length) * radius;
    points[i + 1] = cy + (ny / length) * radius;
    points[i + 2] = cz + (nz / length) * radius;
    moved = true;
  }
  return moved;
}
