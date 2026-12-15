import { describe, expect, it } from "vitest";
import { flatDistortion } from "@/lib/flatten/flatDistortion";
import { flattenPatch } from "@/lib/flatten/flattenPatch";
import type { SurfacePatch } from "@/types/flatten";

/** A grid patch over (u, v) ∈ [0, 1]², `columns` × `rows` cells, each cell two triangles. */
function gridPatch(columns: number, rows: number, at: (u: number, v: number) => [number, number, number]): SurfacePatch {
  const positions: number[] = [], triangles: number[] = [];
  for (let j = 0; j <= rows; j++) for (let i = 0; i <= columns; i++) positions.push(...at(i / columns, j / rows));
  const id = (i: number, j: number) => j * (columns + 1) + i;
  for (let j = 0; j < rows; j++) for (let i = 0; i < columns; i++) triangles.push(id(i, j), id(i + 1, j), id(i + 1, j + 1), id(i, j), id(i + 1, j + 1), id(i, j + 1));
  return { positions: Float64Array.from(positions), triangles: Uint32Array.from(triangles) };
}
const distance = (points: Float64Array, a: number, b: number) => Math.hypot(points[a * 2] - points[b * 2], points[a * 2 + 1] - points[b * 2 + 1]);
const range = (values: Float64Array) => [Math.min(...values), Math.max(...values)];

const R = 0.1, HEIGHT = 0.3, COLUMNS = 24, ROWS = 16;
const cylinder = gridPatch(COLUMNS, ROWS, (u, v) => [R * Math.cos(Math.PI * u), HEIGHT * v, R * Math.sin(Math.PI * u)]);

describe("flattening a surface patch", () => {
  it("unrolls half a cylinder into a rectangle, every edge within 0.5 % and every area within 1 %", () => {
    const flat = flattenPatch(cylinder);
    const { area, longest, shortest } = flatDistortion(cylinder, flat.points);
    expect(range(longest)[1]).toBeLessThan(1.005);
    expect(range(shortest)[0]).toBeGreaterThan(0.995);
    const [low, high] = range(area);
    expect(low).toBeGreaterThan(0.99);
    expect(high).toBeLessThan(1.01);
    // Corners: the straight line across the flat piece is the arc's length, half the circumference.
    const corner = (i: number, j: number) => j * (COLUMNS + 1) + i;
    const chordLength = 2 * R * Math.sin(Math.PI / COLUMNS / 2) * COLUMNS;
    expect(distance(flat.points, corner(0, 0), corner(COLUMNS, 0))).toBeCloseTo(chordLength, 3);
    expect(distance(flat.points, corner(0, 0), corner(0, ROWS))).toBeCloseTo(HEIGHT, 4);
    expect(distance(flat.points, corner(0, 0), corner(COLUMNS, ROWS))).toBeCloseTo(Math.hypot(chordLength, HEIGHT), 3);
  });

  it("unrolls part of a cone into a circular sector of angle π·sin α", () => {
    const slope = Math.PI / 6; // half-angle α: sin α = ½, so half the cone opens to a quarter circle
    const cone = gridPatch(COLUMNS, ROWS, (u, v) => {
      const s = 0.1 + 0.2 * v, phi = Math.PI * u;
      return [s * Math.sin(slope) * Math.cos(phi), -s * Math.cos(slope), s * Math.sin(slope) * Math.sin(phi)];
    });
    const flat = flattenPatch(cone);
    const { area, longest, shortest } = flatDistortion(cone, flat.points);
    expect(range(longest)[1]).toBeLessThan(1.005);
    expect(range(shortest)[0]).toBeGreaterThan(0.995);
    expect(range(area)[0]).toBeGreaterThan(0.99);
    expect(range(area)[1]).toBeLessThan(1.01);
    // The two straight edges (generators) meet at the apex at the sector's angle.
    const point = (i: number, j: number) => [flat.points[(j * (COLUMNS + 1) + i) * 2], flat.points[(j * (COLUMNS + 1) + i) * 2 + 1]];
    const direction = (i: number) => { const [ax, ay] = point(i, 0), [bx, by] = point(i, ROWS); return Math.atan2(by - ay, bx - ax); };
    let angle = Math.abs(direction(COLUMNS) - direction(0));
    if (angle > Math.PI) angle = 2 * Math.PI - angle;
    // Polygonal arc: the angle opened by 24 flat facets, close to π·sin α.
    expect(angle).toBeCloseTo(Math.PI * Math.sin(slope), 2);
  });

  it("spreads the stretch over a piece of a sphere instead of tearing or folding it", () => {
    const cap = gridPatch(20, 20, (u, v) => {
      const lon = (u - 0.5) * 1.2, lat = (v - 0.5) * 1.2;
      return [0.12 * Math.cos(lat) * Math.sin(lon), 0.12 * Math.sin(lat), 0.12 * Math.cos(lat) * Math.cos(lon)];
    });
    const flat = flattenPatch(cap);
    const { area } = flatDistortion(cap, flat.points);
    const [low, high] = range(area);
    expect(low).toBeGreaterThan(0.85);
    expect(high).toBeLessThan(1.15);
    // No triangle turned over: every flat triangle keeps the patch's side up.
    for (let t = 0; t < cap.triangles.length / 3; t++) {
      const [a, b, c] = [cap.triangles[t * 3] * 2, cap.triangles[t * 3 + 1] * 2, cap.triangles[t * 3 + 2] * 2];
      const p = flat.points;
      expect((p[b] - p[a]) * (p[c + 1] - p[a + 1]) - (p[c] - p[a]) * (p[b + 1] - p[a + 1])).toBeGreaterThan(0);
    }
  });

  it("applies the ease: −10 % cuts every length 10 % shorter", () => {
    const { longest, shortest } = flatDistortion(cylinder, flattenPatch(cylinder, { ease: -0.1 }).points);
    expect(range(longest)[1]).toBeLessThan(0.9 * 1.005);
    expect(range(shortest)[0]).toBeGreaterThan(0.9 * 0.995);
  });

  it("a mirrored patch gives the mirrored piece", () => {
    const mirrored = { ...cylinder, positions: cylinder.positions.map((value, k) => (k % 3 === 0 ? -value : value)) };
    const a = flattenPatch(cylinder).points, b = flattenPatch(mirrored).points;
    const count = a.length / 2;
    for (const [p, q] of [[0, count - 1], [3, 200], [17, 311], [COLUMNS, ROWS * (COLUMNS + 1)]]) {
      expect(distance(b, p, q)).toBeCloseTo(distance(a, p, q), 5);
    }
  });
});
