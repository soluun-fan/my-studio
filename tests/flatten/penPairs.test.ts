import { describe, expect, it } from "vitest";
import { cutRegion } from "@/lib/flatten/cutRegion";
import { flatOutline } from "@/lib/flatten/flatOutline";
import { flattenPatch } from "@/lib/flatten/flattenPatch";
import { mirrorSurfacePoint } from "@/lib/flatten/mirrorSurfacePoint";
import type { CutRegion, FlatPatch, SurfacePatch, SurfacePoint } from "@/types/flatten";
import type { Point } from "@/types/pattern";

const R = 0.12, RINGS = 24, COLUMNS = 48;

/** A closed sphere (latitude rings and two poles), counter-clockwise seen from outside; symmetric in x = 0. */
function sphere(): SurfacePatch {
  const positions = [0, -R, 0], triangles: number[] = [];
  for (let j = 1; j < RINGS; j++) for (let i = 0; i < COLUMNS; i++) {
    const lat = -Math.PI / 2 + (Math.PI * j) / RINGS, lon = (2 * Math.PI * i) / COLUMNS;
    positions.push(R * Math.cos(lat) * Math.cos(lon), R * Math.sin(lat), R * Math.cos(lat) * Math.sin(lon));
  }
  const top = positions.length / 3;
  positions.push(0, R, 0);
  const id = (i: number, j: number) => (j === 0 ? 0 : j === RINGS ? top : 1 + (j - 1) * COLUMNS + (((i % COLUMNS) + COLUMNS) % COLUMNS));
  for (let j = 0; j < RINGS; j++) for (let i = 0; i < COLUMNS; i++) {
    if (j > 0) triangles.push(id(i, j), id(i + 1, j + 1), id(i + 1, j));
    if (j < RINGS - 1) triangles.push(id(i, j), id(i, j + 1), id(i + 1, j + 1));
  }
  return { positions: Float64Array.from(positions), triangles: Uint32Array.from(triangles) };
}

const ball = sphere();

/** A pen point on the mesh point at column i of ring j. */
function at(i: number, j: number): SurfacePoint {
  const point = 1 + (j - 1) * COLUMNS + i;
  const k = ball.triangles.indexOf(point);
  const weights: [number, number, number] = [0, 0, 0];
  weights[k % 3] = 1;
  return { triangle: Math.floor(k / 3), weights };
}

/** Flat length of the region's rim between two pen corners, along the arc that passes no other corner. */
function rimLength(region: CutRegion, flat: FlatPatch, from: number, to: number): number {
  const { boundary, corners } = region;
  const others = new Set(corners.filter((_, k) => k !== from && k !== to));
  for (const step of [1, -1]) {
    let k = boundary.indexOf(corners[from]), sum = 0, clear = true;
    while (boundary[k] !== corners[to]) {
      const next = (k + step + boundary.length) % boundary.length;
      const p = boundary[k], q = boundary[next];
      sum += Math.hypot(flat.points[q * 2] - flat.points[p * 2], flat.points[q * 2 + 1] - flat.points[p * 2 + 1]);
      if (others.has(q)) clear = false;
      k = next;
    }
    if (clear) return sum;
  }
  throw new Error("The two corners are not next to each other on the rim.");
}

const areaOf = (start: Point, outline: { to: Point }[]) => {
  const points = [start, ...outline.map((s) => s.to)];
  return points.reduce((sum, p, k) => { const q = points[(k + 1) % points.length]; return sum + p.x * q.y - q.x * p.y; }, 0) / 2;
};

describe("3D pen pairs", () => {
  it("a line shared by two regions flattens to the same length in both, so the seam matches (within 0.5 %)", () => {
    // Two panels side by side below the equator; the meridian at column 8 is the seam between them.
    const left = cutRegion(ball, [at(2, 6), at(8, 6), at(8, 14), at(2, 14)]);
    const right = cutRegion(ball, [at(8, 6), at(14, 6), at(14, 14), at(8, 14)]);
    const leftFlat = flattenPatch(left.patch), rightFlat = flattenPatch(right.patch);
    const leftSeam = rimLength(left, leftFlat, 1, 2), rightSeam = rimLength(right, rightFlat, 3, 0);
    const onBody = R * (Math.PI * 8) / RINGS;
    expect(Math.abs(leftSeam - rightSeam) / onBody).toBeLessThan(0.005);
    // A 45° × 60° panel of a sphere cannot lie flat: its rim comes out longer than on the body (measured +2.4 %, both alike).
    expect(Math.abs(leftSeam - onBody) / onBody).toBeLessThan(0.03);
  });

  it("a loop mirrored left to right gives the mirrored piece", () => {
    const loop = [at(2, 6), at(8, 6), at(8, 14), at(2, 14)];
    // Mirrored points, in reverse order so the loop still runs the same way round its region seen from outside.
    const mirrored = loop.map((point) => mirrorSurfacePoint(ball, point, 0)).reverse();
    for (const { gap } of mirrored) expect(gap).toBeLessThan(1e-9);
    const one = cutRegion(ball, loop), other = cutRegion(ball, mirrored.map(({ point }) => point));
    const a = flatOutline(one, flattenPatch(one.patch)), b = flatOutline(other, flattenPatch(other.patch));
    expect(areaOf(a.start, a.outline)).toBeCloseTo(areaOf(b.start, b.outline), 0);
    // Reflect b across x and put both centred: every corner of one lies on a corner of the other within 1.5 mm.
    const centre = (points: Point[]) => {
      const cx = points.reduce((s, p) => s + p.x, 0) / points.length, cy = points.reduce((s, p) => s + p.y, 0) / points.length;
      return points.map((p) => ({ x: p.x - cx, y: p.y - cy }));
    };
    const pa = centre(a.outline.map((s) => s.to)), pb = centre(b.outline.map((s) => ({ x: -s.to.x, y: s.to.y })));
    const farthest = Math.max(...pa.map((p) => Math.min(...pb.map((q) => Math.hypot(p.x - q.x, p.y - q.y)))));
    expect(farthest).toBeLessThan(0.15);
  });
});
