import { describe, expect, it } from "vitest";
import { cutRegion } from "@/lib/flatten/cutRegion";
import { flatDistortion } from "@/lib/flatten/flatDistortion";
import { flatOutline } from "@/lib/flatten/flatOutline";
import { flattenPatch } from "@/lib/flatten/flattenPatch";
import type { SurfacePatch, SurfacePoint } from "@/types/flatten";

const R = 0.1, COLUMNS = 48, ROWS = 30, HEIGHT = 0.6;

/** A tube round the y axis, closed round (welded), open top and bottom, triangles counter-clockwise seen from outside. */
function tube(): SurfacePatch {
  const positions: number[] = [], triangles: number[] = [];
  for (let j = 0; j <= ROWS; j++) for (let i = 0; i < COLUMNS; i++) {
    const phi = (2 * Math.PI * i) / COLUMNS;
    positions.push(R * Math.cos(phi), (HEIGHT * j) / ROWS, R * Math.sin(phi));
  }
  const id = (i: number, j: number) => j * COLUMNS + (i % COLUMNS);
  for (let j = 0; j < ROWS; j++) for (let i = 0; i < COLUMNS; i++) {
    triangles.push(id(i, j), id(i, j + 1), id(i + 1, j + 1), id(i, j), id(i + 1, j + 1), id(i + 1, j));
  }
  return { positions: Float64Array.from(positions), triangles: Uint32Array.from(triangles) };
}

/** A closed sphere (latitude rings and two poles), counter-clockwise seen from outside. */
function sphere(rings = 24, columns = 48): SurfacePatch {
  const positions = [0, -R, 0], triangles: number[] = [];
  for (let j = 1; j < rings; j++) for (let i = 0; i < columns; i++) {
    const lat = -Math.PI / 2 + (Math.PI * j) / rings, lon = (2 * Math.PI * i) / columns;
    positions.push(R * Math.cos(lat) * Math.cos(lon), R * Math.sin(lat), R * Math.cos(lat) * Math.sin(lon));
  }
  const top = positions.length / 3;
  positions.push(0, R, 0);
  const id = (i: number, j: number) => (j === 0 ? 0 : j === rings ? top : 1 + (j - 1) * columns + (i % columns));
  for (let j = 0; j < rings; j++) for (let i = 0; i < columns; i++) {
    if (j > 0) triangles.push(id(i, j), id(i + 1, j + 1), id(i + 1, j));
    if (j < rings - 1) triangles.push(id(i, j), id(i, j + 1), id(i + 1, j + 1));
  }
  return { positions: Float64Array.from(positions), triangles: Uint32Array.from(triangles) };
}

/** A pen point exactly on a mesh point. */
function atPoint(surface: SurfacePatch, point: number): SurfacePoint {
  const at = surface.triangles.indexOf(point);
  const weights: [number, number, number] = [0, 0, 0];
  weights[at % 3] = 1;
  return { triangle: Math.floor(at / 3), weights };
}

const areaOf = ({ positions, triangles }: SurfacePatch) => {
  let sum = 0;
  for (let t = 0; t < triangles.length / 3; t++) {
    const [a, b, c] = [0, 1, 2].map((j) => [0, 1, 2].map((k) => positions[triangles[t * 3 + j] * 3 + k]));
    const u = b.map((v, k) => v - a[k]), w = c.map((v, k) => v - a[k]);
    sum += Math.hypot(u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]) / 2;
  }
  return sum;
};

describe("cutting a region along a 3D pen loop", () => {
  const surface = tube();
  const before = Float64Array.from(surface.positions);
  // A rectangle on the tube: a quarter turn wide (columns 0 … 12), rows 10 … 20 (20 cm high).
  const loop = [[0, 10], [0, 20], [12, 20], [12, 10]].map(([i, j]) => atPoint(surface, j * COLUMNS + i));

  it("follows the surface: a quarter turn by 20 cm, cut out whole and flattened into that rectangle", () => {
    const region = cutRegion(surface, loop);
    const arc = 12 * 2 * R * Math.sin(Math.PI / COLUMNS);
    expect(areaOf(region.patch)).toBeCloseTo(arc * 0.2, 4);
    expect(region.corners).toHaveLength(4);
    const outline = flatOutline(region, flattenPatch(region.patch));
    // Straight runs collapse to the four corners: a rectangle arc × 20 cm.
    expect(outline.outline).toHaveLength(4);
    const xs = [outline.start, ...outline.outline.map((s) => s.to)].map((p) => p.x), ys = [outline.start, ...outline.outline.map((s) => s.to)].map((p) => p.y);
    expect(Math.max(...ys) - Math.min(...ys)).toBeCloseTo(20, 1);
    expect(Math.max(...xs) - Math.min(...xs)).toBeCloseTo(arc * 100, 1);
    expect(surface.positions).toEqual(before);
  });

  it("puts up on the body at the top of the piece", () => {
    const region = cutRegion(surface, loop);
    const outline = flatOutline(region, flattenPatch(region.patch));
    // The loop starts low (row 10) and goes up (row 20): the second corner is 20 cm higher, so 20 cm less in pattern y.
    expect(outline.outline[0].to.y - outline.start.y).toBeCloseTo(-20, 1);
  });

  it("with a point inside, takes that side: the rest of the tube", () => {
    const inside = atPoint(surface, 15 * COLUMNS + 30);
    const region = cutRegion(surface, loop, inside);
    const whole = areaOf(surface);
    expect(areaOf(region.patch)).toBeCloseTo(whole - areaOf(cutRegion(surface, loop).patch), 5);
  });

  it("follows the surface between pen points inside triangles", () => {
    const middle = (i: number, j: number): SurfacePoint => ({ triangle: (j * COLUMNS + i) * 2, weights: [1 / 3, 1 / 3, 1 / 3] });
    const region = cutRegion(surface, [middle(2, 5), middle(2, 15), middle(9, 15), middle(9, 5)]);
    const flat = flattenPatch(region.patch);
    const { area } = flatDistortion(region.patch, flat.points);
    expect(Math.min(...area)).toBeGreaterThan(0.98);
    expect(Math.max(...area)).toBeLessThan(1.02);
    expect(flatOutline(region, flat).outline.length).toBeGreaterThanOrEqual(4);
  });

  it("cuts a cap from a sphere: the smaller side, its rim counter-clockwise round it seen from outside", () => {
    const ball = sphere();
    // Six points on the ring at 30° north: each line between them is a great-circle arc.
    const ring = 1 + 15 * 48;
    const region = cutRegion(ball, [0, 8, 16, 24, 32, 40].map((i) => atPoint(ball, ring + i)));
    expect(areaOf(region.patch)).toBeLessThan(areaOf(ball) / 2);
    const { positions } = region.patch;
    const top = region.boundary.every((p) => positions[p * 3 + 1] < R * 0.99);
    expect(top).toBe(true);
    // Seen from above (outside), counter-clockwise: in x, z with y up, a positive turn is −(x dz − z dx).
    let turn = 0;
    region.boundary.forEach((p, k) => {
      const q = region.boundary[(k + 1) % region.boundary.length];
      turn += positions[p * 3 + 2] * positions[q * 3] - positions[p * 3] * positions[q * 3 + 2];
    });
    expect(turn).toBeGreaterThan(0);
    const flat = flattenPatch(region.patch);
    const { area } = flatDistortion(region.patch, flat.points);
    // A cap 60° from the pole cannot lie flat: the stretch is spread both ways (measured 0.88 … 1.16).
    expect(Math.min(...area)).toBeGreaterThan(0.85);
    expect(Math.max(...area)).toBeLessThan(1.2);
    // A smaller cap (37.5° from the pole) is nearly flat: within 3 % (measured 0.99 … 1.02).
    const small = cutRegion(ball, [0, 8, 16, 24, 32, 40].map((i) => atPoint(ball, 1 + 20 * 48 + i)));
    const smallArea = flatDistortion(small.patch, flattenPatch(small.patch).points).area;
    expect(Math.min(...smallArea)).toBeGreaterThan(0.97);
    expect(Math.max(...smallArea)).toBeLessThan(1.03);
  });

  it("refuses a loop of fewer than three points", () => {
    expect(() => cutRegion(surface, loop.slice(0, 2))).toThrow();
  });
});
