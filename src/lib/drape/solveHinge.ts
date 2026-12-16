/** A fold this far (radians, 15°) from rest has buckled (J3): a solver setting, not a measured fabric value. */
const BUCKLE_ANGLE = Math.PI / 12;

/**
 * One XPBD step of a bending hinge, flat at rest (dihedral angle 0): triangles (a, b, c) and (b, a, d) share edge ab.
 * Angle gradients follow Bridson et al. 2003 ("Simulation of clothing with folds and wrinkles").
 * `alpha` is the compliance divided by the substep squared. `buckled` (J3, plan; Choi & Ko 2002): once the fold is more than
 * `BUCKLE_ANGLE` from rest the hinge keeps only this share of its stiffness, so a crease, once started, folds sharply; 1 = never.
 */
export function solveHinge(p: Float64Array, w: Float64Array, a: number, b: number, c: number, d: number, alpha: number, restAngle = 0, held = 0, buckled = 1) {
  const ia = a * 3, ib = b * 3, ic = c * 3, id = d * 3;
  const ex = p[ib] - p[ia], ey = p[ib + 1] - p[ia + 1], ez = p[ib + 2] - p[ia + 2];
  const edge = Math.sqrt(ex * ex + ey * ey + ez * ez);
  if (edge < 1e-9) return held;
  // N1 = (c − a) × (c − b), N2 = (d − b) × (d − a)
  const cax = p[ic] - p[ia], cay = p[ic + 1] - p[ia + 1], caz = p[ic + 2] - p[ia + 2];
  const cbx = p[ic] - p[ib], cby = p[ic + 1] - p[ib + 1], cbz = p[ic + 2] - p[ib + 2];
  const dax = p[id] - p[ia], day = p[id + 1] - p[ia + 1], daz = p[id + 2] - p[ia + 2];
  const dbx = p[id] - p[ib], dby = p[id + 1] - p[ib + 1], dbz = p[id + 2] - p[ib + 2];
  const n1x = cay * cbz - caz * cby, n1y = caz * cbx - cax * cbz, n1z = cax * cby - cay * cbx;
  const n2x = dby * daz - dbz * day, n2y = dbz * dax - dbx * daz, n2z = dbx * day - dby * dax;
  const l1 = n1x * n1x + n1y * n1y + n1z * n1z, l2 = n2x * n2x + n2y * n2y + n2z * n2z;
  if (l1 < 1e-20 || l2 < 1e-20) return held;
  const s1 = Math.sqrt(l1), s2 = Math.sqrt(l2);
  const cos = (n1x * n2x + n1y * n2y + n1z * n2z) / (s1 * s2);
  const crossX = n1y * n2z - n1z * n2y, crossY = n1z * n2x - n1x * n2z, crossZ = n1x * n2y - n1y * n2x;
  const sin = (crossX * ex + crossY * ey + crossZ * ez) / (s1 * s2 * edge);
  const angle = Math.atan2(sin, cos);
  // Gradients: u_c = |e| N1/|N1|², u_d = |e| N2/|N2|², u_a and u_b by the edge projections.
  const g1 = edge / l1, g2 = edge / l2;
  const tcb = (cbx * ex + cby * ey + cbz * ez) / (edge * edge), tdb = (dbx * ex + dby * ey + dbz * ez) / (edge * edge);
  const tca = (cax * ex + cay * ey + caz * ez) / (edge * edge), tda = (dax * ex + day * ey + daz * ez) / (edge * edge);
  const ga1 = tcb * g1, ga2 = tdb * g2, gb1 = -tca * g1, gb2 = -tda * g2;
  const ax = ga1 * n1x + ga2 * n2x, ay = ga1 * n1y + ga2 * n2y, az = ga1 * n1z + ga2 * n2z;
  const bx = gb1 * n1x + gb2 * n2x, by = gb1 * n1y + gb2 * n2y, bz = gb1 * n1z + gb2 * n2z;
  const cx = g1 * n1x, cy = g1 * n1y, cz = g1 * n1z;
  const dx = g2 * n2x, dy = g2 * n2y, dz = g2 * n2z;
  const wa = w[a], wb = w[b], wc = w[c], wd = w[d];
  // With this angle sign the gradients point toward opening the hinge: step along them to flatten it.
  // The normal-pair angle above has the opposite sign to folding the far corner towards the cloth face.
  const difference = angle + restAngle;
  const error = restAngle === 0 ? angle : Math.atan2(Math.sin(difference), Math.cos(difference));
  const soft = buckled !== 1 && Math.abs(error) > BUCKLE_ANGLE ? alpha / buckled : alpha;
  // Written out per corner: this runs ten million times a drape, and small arrays here cost more than the maths.
  const denominator = soft + wa * (ax * ax + ay * ay + az * az) + wb * (bx * bx + by * by + bz * bz)
    + wc * (cx * cx + cy * cy + cz * cz) + wd * (dx * dx + dy * dy + dz * dz);
  if (denominator < 1e-20) return held;
  const lambda = (error - soft * held) / denominator;
  p[ia] += wa * ax * lambda; p[ia + 1] += wa * ay * lambda; p[ia + 2] += wa * az * lambda;
  p[ib] += wb * bx * lambda; p[ib + 1] += wb * by * lambda; p[ib + 2] += wb * bz * lambda;
  p[ic] += wc * cx * lambda; p[ic + 1] += wc * cy * lambda; p[ic + 2] += wc * cz * lambda;
  p[id] += wd * dx * lambda; p[id + 1] += wd * dy * lambda; p[id + 2] += wd * dz * lambda;
  return held + lambda;
}
