import type { BodyModel } from "@/types/body";

/**
 * The points MakeHuman's nipple-point target moves: the nipple tip on each side (the body file keeps it only for this). Its
 * nipple-size patch, the whole areola mound, was tried first and took 9 mm off the front of the bust (2026-12-11).
 */
const PATCH_TARGET = "breast/nipple-point-decr";
/** Rings of points round the target's patch that are refilled too, so the fill fades into the skin instead of ending at its edge. */
const GROW_RINGS = 1;

/**
 * A membrane fill of the patch, solved once per body model: for each patch point, how its position follows from the points
 * round the patch. `rows`: the Laplacian of every patch point, split into patch and outside terms.
 */
type Fill = {
  patch: Uint32Array;
  outside: Uint32Array;
  rows: { inPatch: [number, number][]; fromOutside: [number, number][] }[];
  /** Lower-triangular Cholesky factor of the normal equations (row-major, patch × patch). */
  factor: Float64Array;
};
const fills = new WeakMap<BodyModel, Fill | null>();

function neighboursOf(triangles: Uint16Array, points: Set<number>): Map<number, Set<number>> {
  const around = new Map<number, Set<number>>([...points].map((point) => [point, new Set<number>()]));
  for (let t = 0; t < triangles.length; t += 3) {
    for (let corner = 0; corner < 3; corner++) {
      around.get(triangles[t + corner])?.add(triangles[t + ((corner + 1) % 3)]).add(triangles[t + ((corner + 2) % 3)]);
    }
  }
  return around;
}

function cholesky(matrix: Float64Array, size: number): Float64Array {
  const factor = new Float64Array(size * size);
  for (let i = 0; i < size; i++) {
    for (let j = 0; j <= i; j++) {
      let sum = matrix[i * size + j];
      for (let k = 0; k < j; k++) sum -= factor[i * size + k] * factor[j * size + k];
      factor[i * size + j] = i === j ? Math.sqrt(sum) : sum / factor[j * size + j];
    }
  }
  return factor;
}

/**
 * The patch is refilled as a membrane stretched over the skin round it (each point the mean of its neighbours: the harmonic
 * fill of hole filling, uniform weights). A membrane cannot rise above its rim, so no tip is left; a thin-plate fill was
 * tried and carried the breast's cone on into a sharper point (2026-12-11). The ring round the grown patch stays where it is.
 */
function fillOf(model: BodyModel): Fill | null {
  if (fills.has(model)) return fills.get(model)!;
  const target = model.targets.get(PATCH_TARGET);
  if (!target) {
    fills.set(model, null);
    return null;
  }
  const grown = new Set<number>(target.indices);
  for (let ring = 0; ring < GROW_RINGS; ring++) {
    for (const next of neighboursOf(model.triangles, grown).values()) for (const point of next) if (point < model.bodyVertexCount) grown.add(point);
  }
  const patch = Uint32Array.from(grown);
  const slot = new Map<number, number>();
  patch.forEach((point, k) => slot.set(point, k));
  const around = neighboursOf(model.triangles, grown);
  const outsideSlot = new Map<number, number>();
  const rows = [...patch].map((point) => {
    const row = { inPatch: [] as [number, number][], fromOutside: [] as [number, number][] };
    const add = (other: number, weight: number) => {
      const k = slot.get(other);
      if (k !== undefined) return row.inPatch.push([k, weight]);
      if (!outsideSlot.has(other)) outsideSlot.set(other, outsideSlot.size);
      row.fromOutside.push([outsideSlot.get(other)!, weight]);
    };
    const ring = around.get(point)!;
    add(point, 1);
    for (const other of ring) add(other, -1 / ring.size);
    return row;
  });
  const size = patch.length, normal = new Float64Array(size * size);
  for (const { inPatch } of rows) for (const [i, a] of inPatch) for (const [j, b] of inPatch) normal[i * size + j] += a * b;
  const fill = { patch, outside: Uint32Array.from(outsideSlot.keys()), rows, factor: cholesky(normal, size) };
  fills.set(model, fill);
  return fill;
}

/** Smooths the nipples away (in place), leaving the breast's shape: the studio's figures are mannequins. */
export function smoothNipples(model: BodyModel, positions: Float64Array): void {
  const fill = fillOf(model);
  if (!fill) return;
  const { patch, outside, rows, factor } = fill, size = patch.length;
  for (let axis = 0; axis < 3; axis++) {
    // Right-hand side: −Aᵀ (what the fixed points add to each Laplacian), then forward and back substitution.
    const value = new Float64Array(size);
    for (const { inPatch, fromOutside } of rows) {
      let fixed = 0;
      for (const [k, weight] of fromOutside) fixed += weight * positions[outside[k] * 3 + axis];
      for (const [i, weight] of inPatch) value[i] -= weight * fixed;
    }
    for (let i = 0; i < size; i++) {
      for (let k = 0; k < i; k++) value[i] -= factor[i * size + k] * value[k];
      value[i] /= factor[i * size + i];
    }
    for (let i = size - 1; i >= 0; i--) {
      for (let k = i + 1; k < size; k++) value[i] -= factor[k * size + i] * value[k];
      value[i] /= factor[i * size + i];
    }
    patch.forEach((point, k) => (positions[point * 3 + axis] = value[k]));
  }
}
