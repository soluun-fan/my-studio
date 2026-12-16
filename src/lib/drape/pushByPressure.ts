import type { DrapeState } from "@/types/drape";

/**
 * Pressure on the cloth (plan D7, CLO's Pressure): each grain triangle with a pressure (Pa) pushes its three corners out along its
 * face, by pressure × area shared three ways, over each corner's mass, for one substep (a step of position, as gravity is). Faces
 * point out of the garment (`orientPanels`), so a padded piece sewn at its edges puffs up away from the body.
 */
export function pushByPressure({ positions: p, inverseMass: w, grain: { triangles }, pressure }: DrapeState, dt: number) {
  if (!pressure) return;
  const step = dt * dt;
  for (let t = 0; t < pressure.length; t++) {
    if (pressure[t] === 0) continue;
    const a = triangles[t * 3] * 3, b = triangles[t * 3 + 1] * 3, c = triangles[t * 3 + 2] * 3;
    const ex = p[b] - p[a], ey = p[b + 1] - p[a + 1], ez = p[b + 2] - p[a + 2];
    const fx = p[c] - p[a], fy = p[c + 1] - p[a + 1], fz = p[c + 2] - p[a + 2];
    // The cross product is twice the area along the face: force per corner = pressure × cross / 6.
    const share = (pressure[t] * step) / 6;
    const nx = (ey * fz - ez * fy) * share, ny = (ez * fx - ex * fz) * share, nz = (ex * fy - ey * fx) * share;
    for (const v of [a, b, c]) {
      const inverse = w[v / 3];
      p[v] += nx * inverse; p[v + 1] += ny * inverse; p[v + 2] += nz * inverse;
    }
  }
}
