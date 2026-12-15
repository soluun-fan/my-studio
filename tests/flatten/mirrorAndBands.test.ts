import { describe, expect, it } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import FlatDistortionMap from "@/components/pattern/FlatDistortionMap";
import { distortionBands } from "@/lib/flatten/distortionBands";
import { flatDistortion } from "@/lib/flatten/flatDistortion";
import { flattenPatch } from "@/lib/flatten/flattenPatch";
import { flatUpTurn } from "@/lib/flatten/flatUpTurn";
import { mirrorSurfacePoint } from "@/lib/flatten/mirrorSurfacePoint";
import type { SurfacePatch, SurfacePoint } from "@/types/flatten";

const R = 0.1, COLUMNS = 48, ROWS = 20, HEIGHT = 0.4;

/** A tube round a vertical axis at x = `shift`, open top and bottom, counter-clockwise seen from outside. */
function tube(shift = 0, columns = COLUMNS): SurfacePatch {
  const positions: number[] = [], triangles: number[] = [];
  for (let j = 0; j <= ROWS; j++) for (let i = 0; i < columns; i++) {
    const phi = (2 * Math.PI * i) / columns;
    positions.push(shift + R * Math.cos(phi), (HEIGHT * j) / ROWS, R * Math.sin(phi));
  }
  const id = (i: number, j: number) => j * columns + (i % columns);
  for (let j = 0; j < ROWS; j++) for (let i = 0; i < columns; i++) {
    triangles.push(id(i, j), id(i, j + 1), id(i + 1, j + 1), id(i, j), id(i + 1, j + 1), id(i + 1, j));
  }
  return { positions: Float64Array.from(positions), triangles: Uint32Array.from(triangles) };
}

const placeOf = ({ positions, triangles }: SurfacePatch, { triangle, weights }: SurfacePoint) =>
  [0, 1, 2].map((k) => weights.reduce((sum, w, j) => sum + w * positions[triangles[triangle * 3 + j] * 3 + k], 0));

describe("mirroring a 3D pen point left to right", () => {
  const pen: SurfacePoint = { triangle: 5 * 2 * COLUMNS + 2 * 3, weights: [0.2, 0.5, 0.3] };

  it("lands on the other side at the same height and depth, on the surface", () => {
    for (const shift of [0, 0.5]) {
      const surface = tube(shift);
      const from = placeOf(surface, pen);
      const { point, gap } = mirrorSurfacePoint(surface, pen);
      const to = placeOf(surface, point);
      expect(gap).toBeLessThan(0.003);
      expect(to[0] - shift).toBeCloseTo(-(from[0] - shift), 2);
      expect(to[1]).toBeCloseTo(from[1], 3);
      expect(to[2]).toBeCloseTo(from[2], 2);
      expect(point.weights.reduce((a, b) => a + b, 0)).toBeCloseTo(1, 9);
    }
  });

  it("reports the gap where the other side is not there", () => {
    const surface = tube();
    expect(mirrorSurfacePoint(surface, pen, 0.3).gap).toBeGreaterThan(0.2);
  });
});

describe("the distortion map", () => {
  it("bands each triangle by the edge that departs most from its length on the surface", () => {
    const distortion = {
      area: new Float64Array(5),
      longest: Float64Array.from([1.01, 1.04, 1.09, 1.0, 1.02]),
      shortest: Float64Array.from([0.99, 0.99, 0.98, 0.95, 0.9]),
    };
    expect(distortionBands(distortion)).toEqual(["true", "stretched", "overstretched", "shrunk", "shrunk"]);
  });

  it("reads a cylinder unrolled as true, and a stretch fit cut 10 % small as shrunk", () => {
    const strip = tube(0, COLUMNS);
    // Half the tube: the triangles of columns 0 … 23.
    const keep: number[] = [];
    for (let t = 0; t < strip.triangles.length / 3; t++) if (Math.floor(t / 2) % COLUMNS < COLUMNS / 2) keep.push(t);
    const used = [...new Set(keep.flatMap((t) => [0, 1, 2].map((j) => strip.triangles[t * 3 + j])))].sort((a, b) => a - b);
    const index = new Map(used.map((p, k) => [p, k]));
    const patch: SurfacePatch = {
      positions: Float64Array.from(used.flatMap((p) => [0, 1, 2].map((k) => strip.positions[p * 3 + k]))),
      triangles: Uint32Array.from(keep.flatMap((t) => [0, 1, 2].map((j) => index.get(strip.triangles[t * 3 + j])!))),
    };
    const flat = flattenPatch(patch);
    expect(distortionBands(flatDistortion(patch, flat.points)).every((band) => band === "true")).toBe(true);
    const tight = flattenPatch(patch, { ease: -0.1 });
    expect(distortionBands(flatDistortion(patch, tight.points)).every((band) => band === "shrunk")).toBe(true);
    const markup = renderToStaticMarkup(createElement(FlatDistortionMap, {
      flat, distortion: flatDistortion(patch, flat.points), turn: flatUpTurn(patch, flat), label: "Distortion",
    }));
    expect(markup.match(/<polygon/g)?.length).toBe(keep.length);
    expect(markup).toContain("var(--ok)");
  });
});
