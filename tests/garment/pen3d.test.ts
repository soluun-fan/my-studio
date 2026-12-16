import { describe, expect, it } from "vitest";
import { layFlattenedPieces } from "@/app/(main)/studio/_features/layFlattenedPieces";
import { flattenPenLoop } from "@/app/(main)/studio/_features/flattenPenLoop";
import { surfacePointAt } from "@/app/(main)/studio/_features/surfacePointAt";
import { surfacePosition } from "@/app/(main)/studio/_features/surfacePosition";
import { flattenOutline } from "@/lib/pattern/flattenOutline";
import type { SurfacePatch } from "@/types/flatten";

/** A closed-sided tube (radius 0.15 m, 0.6 m tall), triangles counter-clockwise seen from outside. */
function tube(around = 48, up = 24): SurfacePatch {
  const positions: number[] = [], triangles: number[] = [];
  for (let j = 0; j <= up; j++) for (let i = 0; i < around; i++) {
    const angle = (i / around) * Math.PI * 2;
    positions.push(Math.sin(angle) * 0.15, (j / up) * 0.6, Math.cos(angle) * 0.15);
  }
  for (let j = 0; j < up; j++) for (let i = 0; i < around; i++) {
    const a = j * around + i, b = j * around + ((i + 1) % around), c = a + around, d = b + around;
    triangles.push(a, b, d, a, d, c);
  }
  return { positions: Float64Array.from(positions), triangles: Uint32Array.from(triangles) };
}
/** The pen point nearest `at` on the surface, as a click there gives it. */
function click(surface: SurfacePatch, at: [number, number, number]) {
  let best = 0, nearest = Infinity;
  for (let t = 0; t < surface.triangles.length / 3; t++) {
    const centre = surfacePosition(surface, { triangle: t, weights: [1 / 3, 1 / 3, 1 / 3] });
    const distance = Math.hypot(centre[0] - at[0], centre[1] - at[1], centre[2] - at[2]);
    if (distance < nearest) [best, nearest] = [t, distance];
  }
  return surfacePointAt(surface, best, surfacePosition(surface, { triangle: best, weights: [1 / 3, 1 / 3, 1 / 3] }));
}

describe("3D pen and flatten in the studio (B14)", () => {
  const surface = tube();

  it("a picked point goes back to where it was clicked", () => {
    const point = surfacePointAt(surface, 10, surfacePosition(surface, { triangle: 10, weights: [0.2, 0.3, 0.5] }));
    point.weights.forEach((weight, k) => expect(weight).toBeCloseTo([0.2, 0.3, 0.5][k], 6));
  });

  it("a loop drawn round a patch of the tube flattens to a piece about as big as the patch", () => {
    const corners: [number, number, number][] = [[-0.1, 0.4, 0.11], [0.1, 0.4, 0.11], [0.1, 0.2, 0.11], [-0.1, 0.2, 0.11]];
    const flat = flattenPenLoop(surface, corners.map((at) => click(surface, at)), 0)!;
    expect(flat).not.toBeNull();
    const { points } = flattenOutline(flat.shape.start, flat.shape.outline);
    const height = Math.max(...points.map(({ y }) => y)) - Math.min(...points.map(({ y }) => y));
    expect(height).toBeGreaterThan(17);
    expect(height).toBeLessThan(23);
    expect(flat.distortion.area.length).toBe(flat.flat.triangles.length / 3);
  });

  it("lays flattened pieces side by side right of the sheet", () => {
    const flat = flattenPenLoop(surface, [[-0.1, 0.4, 0.11], [0.1, 0.4, 0.11], [0.1, 0.2, 0.11]].map((at) => click(surface, at as [number, number, number])), 0)!;
    const lefts = layFlattenedPieces([flat, flat], 100).map((shape) => Math.min(...flattenOutline(shape.start, shape.outline).points.map(({ x }) => x)));
    expect(lefts[0]).toBeCloseTo(104, 6);
    expect(lefts[1]).toBeGreaterThan(lefts[0] + 5);
  });
});
