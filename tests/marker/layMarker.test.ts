import { describe, expect, it } from "vitest";
import { DEFAULT_SPEC } from "@/lib/constants";
import { layMarker } from "@/lib/marker/layMarker";
import { draftPattern } from "@/lib/pattern/draftPattern";
import type { MarkerPlacement } from "@/types/marker";
import type { GarmentKind, Point } from "@/types/pattern";

const areaOf = (points: Point[]) => Math.abs(points.reduce((s, p, k) => { const q = points[(k + 1) % points.length]; return s + p.x * q.y - q.x * p.y; }, 0)) / 2;

function crosses(a: Point, b: Point, c: Point, d: Point): boolean {
  const side = (p: Point, q: Point, r: Point) => (q.x - p.x) * (r.y - p.y) - (q.y - p.y) * (r.x - p.x);
  return side(a, b, c) * side(a, b, d) < 0 && side(c, d, a) * side(c, d, b) < 0;
}

function inside(p: Point, polygon: Point[]): boolean {
  let isIn = false;
  for (let k = 0, j = polygon.length - 1; k < polygon.length; j = k++) {
    const a = polygon[k], b = polygon[j];
    if (a.y > p.y !== b.y > p.y && p.x < ((b.x - a.x) * (p.y - a.y)) / (b.y - a.y) + a.x) isIn = !isIn;
  }
  return isIn;
}

/** Whether two placed pieces overlap: any cut lines cross, or one lies inside the other. */
function overlap(one: MarkerPlacement, other: MarkerPlacement): boolean {
  for (const p of one.outline) for (const q of other.outline) {
    for (let i = 0; i < p.length; i++) for (let j = 0; j < q.length; j++) {
      if (crosses(p[i], p[(i + 1) % p.length], q[j], q[(j + 1) % q.length])) return true;
    }
    if (inside(p[0], q) || inside(q[0], p)) return true;
  }
  return false;
}

const WIDTH = 150;

// Each test nests a whole garment (about 0.5 s alone); on a loaded machine that passed 5 s, so the time limit is wider.
describe("marker (plan I5)", { timeout: 30_000 }, () => {
  for (const kind of ["tee", "dress", "skirt", "pants"] as GarmentKind[]) {
    it(`lays every ${kind} piece on the fabric, none overlapping, inside the selvedges`, () => {
      const pattern = draftPattern({ ...DEFAULT_SPEC, kind });
      const marker = layMarker(pattern.pieces, { widthCm: WIDTH });
      expect(marker.unplaced).toEqual([]);
      const copies = pattern.pieces.reduce((n, piece) => n + (piece.cut === "pair" ? 2 : 1), 0);
      expect(marker.placements).toHaveLength(copies);
      for (const placed of marker.placements) for (const p of placed.outline.flat()) {
        expect(p.y).toBeGreaterThanOrEqual(0);
        expect(p.y).toBeLessThanOrEqual(WIDTH);
        expect(p.x).toBeGreaterThanOrEqual(0);
        expect(p.x).toBeLessThanOrEqual(marker.lengthCm + 1e-9);
      }
      marker.placements.forEach((one, k) => marker.placements.slice(k + 1).forEach((other) => expect(overlap(one, other)).toBe(false)));
      // A sensible marker: pieces cover between 55 % and 95 % of the fabric used.
      expect(marker.efficiency).toBeGreaterThan(0.55);
      expect(marker.efficiency).toBeLessThan(0.95);
      // ALD p.36: under 65 % fabric use the layout should suggest a change.
      expect(marker.isBelowBenchmark).toBe(marker.efficiency < 0.65);
    });
  }

  it("flags a wasteful layout below ALD's 65 % benchmark (p.36): the tee on fabric far wider than it needs", () => {
    const pieces = draftPattern({ ...DEFAULT_SPEC, kind: "tee" }).pieces;
    expect(layMarker(pieces, { widthCm: 400 }).isBelowBenchmark).toBe(true);
  });

  it("cuts a pair as mirror images and opens a fold piece out to twice its half", () => {
    const pattern = draftPattern(DEFAULT_SPEC);
    const marker = layMarker(pattern.pieces, { widthCm: WIDTH });
    const sleeves = marker.placements.filter((p) => p.pieceId === "sleeve");
    expect(sleeves.map((p) => p.mirrored).sort()).toEqual([false, true]);
    expect(areaOf(sleeves[0].outline[0])).toBeCloseTo(areaOf(sleeves[1].outline[0]), 6);
    const front = pattern.pieces.find((p) => p.id === "front")!;
    const laid = marker.placements.find((p) => p.pieceId === "front")!;
    expect(laid.unfolded).toBe(front.cut === "fold");
    const total = laid.outline.reduce((sum, polygon) => sum + areaOf(polygon), 0);
    expect(total).toBeCloseTo(areaOf(front.cutPoints) * (front.cut === "fold" ? 2 : 1), 6);
  });

  it("lays the grain along the fabric", () => {
    const pattern = draftPattern(DEFAULT_SPEC);
    const front = pattern.pieces.find((p) => p.id === "front")!;
    const laid = layMarker([front], { widthCm: WIDTH }).placements[0];
    // The front's centre-front fold runs along the grain: on the marker it lies along x.
    const xs = laid.outline.flat().map((p) => p.x), ys = laid.outline.flat().map((p) => p.y);
    const along = Math.max(...xs) - Math.min(...xs), across = Math.max(...ys) - Math.min(...ys);
    expect(along).toBeCloseTo(front.bounds.maxY - front.bounds.minY, 0);
    expect(across).toBeGreaterThan(front.bounds.maxX - front.bounds.minX);
  });

  it("adds shrinkage: 4 % along the grain makes the marker about 4 % longer", () => {
    const { pieces } = draftPattern(DEFAULT_SPEC);
    const plain = layMarker(pieces, { widthCm: WIDTH }), shrunk = layMarker(pieces, { widthCm: WIDTH, shrinkLength: 0.04 });
    const area = (m: typeof plain) => m.placements.reduce((s, p) => s + p.outline.reduce((t, polygon) => t + areaOf(polygon), 0), 0);
    expect(area(shrunk) / area(plain)).toBeCloseTo(1 / 0.96, 6);
    expect(shrunk.lengthCm).toBeGreaterThan(plain.lengthCm);
  });

  it("with a nap, turns no piece end for end; a piece wider than the fabric is left out", () => {
    const { pieces } = draftPattern(DEFAULT_SPEC);
    expect(layMarker(pieces, { widthCm: WIDTH, hasNap: true }).placements.every((p) => !p.turned)).toBe(true);
    expect(layMarker(pieces, { widthCm: 20 }).unplaced.length).toBeGreaterThan(0);
  });
});

describe("marker sheet", () => {
  it("draws every placed polygon", async () => {
    const { createElement } = await import("react");
    const { renderToStaticMarkup } = await import("react-dom/server");
    const { default: MarkerSheet } = await import("@/components/pattern/MarkerSheet");
    const marker = layMarker(draftPattern(DEFAULT_SPEC).pieces, { widthCm: WIDTH });
    const markup = renderToStaticMarkup(createElement(MarkerSheet, { marker, label: "Marker" }));
    expect(markup.match(/<polygon/g)?.length).toBe(marker.placements.reduce((n, p) => n + p.outline.length, 0));
  });
});
