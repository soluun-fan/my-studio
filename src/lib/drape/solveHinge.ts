const RELAXATION = 0.5;

/**
 * One XPBD step of a bending hinge, flat at rest (dihedral angle 0): triangles (a, b, c) and (b, a, d) share edge ab.
 * Angle gradients follow Bridson et al. 2003 ("Simulation of clothing with folds and wrinkles").
 * `alpha` is the compliance divided by the substep squared.
 */
export function solveHinge(p: Float64Array, w: Float64Array, a: number, b: number, c: number, d: number, alpha: number) {
  const ia = a * 3, ib = b * 3, ic = c * 3, id = d * 3;
  const ex = p[ib] - p[ia], ey = p[ib + 1] - p[ia + 1], ez = p[ib + 2] - p[ia + 2];
  const edge = Math.sqrt(ex * ex + ey * ey + ez * ez);
  if (edge < 1e-9) return;
  // N1 = (c − a) × (c − b), N2 = (d − b) × (d − a)
  const cax = p[ic] - p[ia], cay = p[ic + 1] - p[ia + 1], caz = p[ic + 2] - p[ia + 2];
  const cbx = p[ic] - p[ib], cby = p[ic + 1] - p[ib + 1], cbz = p[ic + 2] - p[ib + 2];
  const dax = p[id] - p[ia], day = p[id + 1] - p[ia + 1], daz = p[id + 2] - p[ia + 2];
  const dbx = p[id] - p[ib], dby = p[id + 1] - p[ib + 1], dbz = p[id + 2] - p[ib + 2];
  const n1x = cay * cbz - caz * cby, n1y = caz * cbx - cax * cbz, n1z = cax * cby - cay * cbx;
  const n2x = dby * daz - dbz * day, n2y = dbz * dax - dbx * daz, n2z = dbx * day - dby * dax;
  const l1 = n1x * n1x + n1y * n1y + n1z * n1z, l2 = n2x * n2x + n2y * n2y + n2z * n2z;
  if (l1 < 1e-20 || l2 < 1e-20) return;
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
  const ux = [ga1 * n1x + ga2 * n2x, gb1 * n1x + gb2 * n2x, g1 * n1x, g2 * n2x];
  const uy = [ga1 * n1y + ga2 * n2y, gb1 * n1y + gb2 * n2y, g1 * n1y, g2 * n2y];
  const uz = [ga1 * n1z + ga2 * n2z, gb1 * n1z + gb2 * n2z, g1 * n1z, g2 * n2z];
  const ids = [ia, ib, ic, id], ws = [w[a], w[b], w[c], w[d]];
  let denominator = alpha;
  for (let k = 0; k < 4; k++) denominator += ws[k] * (ux[k] * ux[k] + uy[k] * uy[k] + uz[k] * uz[k]);
  if (denominator < 1e-20) return;
  // With this angle sign the gradients point toward opening the hinge: step along them to flatten it. Only half the
  // linearised step is taken: a full step overshoots stiff hinges in tight creases (the underarm) and makes them buzz.
  const lambda = (RELAXATION * angle) / denominator;
  for (let k = 0; k < 4; k++) {
    p[ids[k]] += ws[k] * ux[k] * lambda;
    p[ids[k] + 1] += ws[k] * uy[k] * lambda;
    p[ids[k] + 2] += ws[k] * uz[k] * lambda;
  }
}
