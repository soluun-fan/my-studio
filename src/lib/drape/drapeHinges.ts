import type { DrapeHinges, DrapeMesh } from "@/types/drape";

/** Corner (x, y) of triangle t in the flat pattern. */
const corner = (corners: Float64Array, t: number, k: number) => [corners[t * 6 + k * 2], corners[t * 6 + k * 2 + 1]];
const area = (corners: Float64Array, t: number) => {
  const [ax, ay] = corner(corners, t, 0), [bx, by] = corner(corners, t, 1), [cx, cy] = corner(corners, t, 2);
  return Math.abs((bx - ax) * (cy - ay) - (by - ay) * (cx - ax)) / 2;
};

/**
 * Every edge shared by two triangles becomes a bending hinge, flat at rest. Its compliance follows discrete shells
 * (Grinspun et al. 2003): stiffness 6·B·|e|² / (A₁ + A₂) for bending rigidity B (N·m), so it does not depend on how
 * fine the mesh is. `rigidity(a, b)` gives B along the edge (more plies are stiffer).
 */
export function drapeHinges(mesh: DrapeMesh, rigidity: (a: number, b: number) => number): DrapeHinges {
  const { triangles, corners } = mesh;
  const firstSide = new Map<string, { t: number; opposite: number; length: number }>();
  const hinges = { a: [] as number[], b: [] as number[], c: [] as number[], d: [] as number[], compliance: [] as number[] };
  for (let t = 0; t < triangles.length / 3; t++) {
    for (let k = 0; k < 3; k++) {
      const a = triangles[t * 3 + k], b = triangles[t * 3 + ((k + 1) % 3)], opposite = triangles[t * 3 + ((k + 2) % 3)];
      const key = a < b ? `${a},${b}` : `${b},${a}`;
      const [ax, ay] = corner(corners, t, k), [bx, by] = corner(corners, t, (k + 1) % 3);
      const length = Math.hypot(bx - ax, by - ay);
      const other = firstSide.get(key);
      if (!other) { firstSide.set(key, { t, opposite, length }); continue; }
      const stiffness = (6 * rigidity(a, b) * length * other.length) / (area(corners, t) + area(corners, other.t) || 1e-12);
      hinges.a.push(a); hinges.b.push(b); hinges.c.push(other.opposite); hinges.d.push(opposite);
      hinges.compliance.push(1 / Math.max(stiffness, 1e-12));
    }
  }
  return {
    a: Uint32Array.from(hinges.a), b: Uint32Array.from(hinges.b), c: Uint32Array.from(hinges.c), d: Uint32Array.from(hinges.d),
    compliance: Float64Array.from(hinges.compliance),
  };
}
