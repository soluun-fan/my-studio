import type { DrapeHinges, DrapeMesh } from "@/types/drape";

/**
 * Stiffness per unit rigidity × |e|² / (A₁ + A₂), calibrated on the cantilever test that defines the presets' bending
 * lengths (Peirce; ASTM D1388: a strip twice its bending length droops 41.5°). The textbook 6 (discrete shells) made a
 * bent sheet store 5.5–10× the smooth sheet's energy on our mesh, so cloth was several times too stiff and its loose
 * tube below the chest rounded out and pushed the front forward. 1.9 gives 42–50° at the solver's substep for bending
 * lengths of 1–6 cm (tests/drape).
 */
const BEND_SCALE = 1.9;
/** Largest |e|² / (A₁ + A₂) a hinge may use (a pair of equilateral triangles gives 1.15, a square's diagonal 2). */
const MAX_SHAPE = 3;

/** Corner (x, y) of triangle t in the flat pattern. */
const corner = (corners: Float64Array, t: number, k: number) => [corners[t * 6 + k * 2], corners[t * 6 + k * 2 + 1]];
const area = (corners: Float64Array, t: number) => {
  const [ax, ay] = corner(corners, t, 0), [bx, by] = corner(corners, t, 1), [cx, cy] = corner(corners, t, 2);
  return Math.abs((bx - ax) * (cy - ay) - (by - ay) * (cx - ax)) / 2;
};

/**
 * Every edge shared by two triangles becomes a bending hinge, flat at rest unless a fold (a pressed line or a folded
 * seam) gives it an angle, and a fold's strength multiplies its stiffness. Its compliance follows discrete shells
 * (Grinspun et al. 2003): stiffness ∝ B·|e|² / (A₁ + A₂) for bending rigidity B (N·m), so it does not depend on how
 * fine the mesh is. `rigidity(a, b)` gives B along the edge (more plies are stiffer).
 */
export function drapeHinges(mesh: DrapeMesh, rigidity: (a: number, b: number) => number): DrapeHinges {
  const { triangles, corners } = mesh;
  const foldKey = (a: number, b: number) => a < b ? `${a},${b}` : `${b},${a}`;
  const folds = new Map(mesh.folds?.map((fold) => [foldKey(fold.a, fold.b), fold]));
  const angles: number[] = [];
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
      // |e|² / (A₁ + A₂) is 1–2 on a sound mesh; a thin triangle would make it, and the hinge, explode (and its normal
      // is too ill-defined to read a bend from), so it is capped.
      const shape = Math.min(MAX_SHAPE, (length * other.length) / (area(corners, t) + area(corners, other.t) || 1e-12));
      const fold = folds.get(key);
      const stiffness = BEND_SCALE * (fold?.rigidity ?? rigidity(a, b)) * (fold?.strength ?? 1) * shape;
      hinges.a.push(a); hinges.b.push(b); hinges.c.push(other.opposite); hinges.d.push(opposite);
      hinges.compliance.push(1 / Math.max(stiffness, 1e-12));
      angles.push(fold?.angle ?? 0);
    }
  }
  return {
    a: Uint32Array.from(hinges.a), b: Uint32Array.from(hinges.b), c: Uint32Array.from(hinges.c), d: Uint32Array.from(hinges.d),
    compliance: Float64Array.from(hinges.compliance),
    restAngle: folds.size ? Float64Array.from(angles) : undefined,
  };
}
