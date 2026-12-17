import { describe, expect, it } from "vitest";
import type { StudioSnapshot } from "@/app/(main)/studio/_features/editPartOf";
import { newProjectSnapshot } from "@/app/(main)/studio/_features/newProjectSnapshot";
import { projectFileOf } from "@/app/(main)/studio/_features/projectFileOf";
import { readProjectFile } from "@/app/(main)/studio/_features/readProjectFile";
import { snapshotOfProject } from "@/app/(main)/studio/_features/snapshotOfProject";
import { DEFAULT_SPEC, DRAPE_PARTICLE_DISTANCE } from "@/lib/constants";
import { pointInPolygon } from "@/lib/dress/geometry/pointInPolygon";
import { cutGarment } from "@/lib/garment/cutGarment";
import { designGarment } from "@/lib/garment/designGarment";
import { drapedParts } from "@/lib/garment/drapedParts";
import { wearerOf } from "@/lib/garment/wearerOf";
import { buildMannequin } from "@/lib/mannequin/buildMannequin";
import { draftPattern } from "@/lib/pattern/draftPattern";
import { anchoredPoints } from "@/lib/trims/anchoredPoints";
import { drapedTopstitch } from "@/lib/trims/drapedTopstitch";
import { savedTopstitchesSchema } from "@/lib/trims/savedTopstitchesSchema";
import { topstitchAnchors } from "@/lib/trims/topstitchAnchors";
import { topstitchRows } from "@/lib/trims/topstitchRows";
import { TOPSTITCH } from "@/lib/trims/topstitchSettings";
import type { GarmentKind, OutlineSegment, Point } from "@/types/pattern";
import type { SavedTopstitches, Topstitch } from "@/types/trims";

const line = (x: number, y: number): OutlineSegment => ({ kind: "line", to: { x, y } });
/** A 10 cm square drawn one way round, and the other. */
const square = { start: { x: 0, y: 0 }, outline: [line(10, 0), line(10, 10), line(0, 10), line(0, 0)] };
const turned = { start: { x: 0, y: 0 }, outline: [line(0, 10), line(10, 10), line(10, 0), line(0, 0)] };
const style = { rows: 3 as const, inset: 0.6, gap: 0.6 };

describe("topstitch rows (G3)", () => {
  it("lie inside the piece at the inset, then a gap further each, whichever way the outline and the span run", () => {
    for (const piece of [square, turned]) {
      const top = piece === square ? 0 : 1; // the edge y = 0 is segment 0 of the square, segment 3 of the other
      for (const isBackwards of [false, true]) {
        const rows = topstitchRows(piece.start, piece.outline, { from: { segment: top ? 3 : 0, at: 0.2 }, to: { segment: top ? 3 : 0, at: 0.8 }, isBackwards: isBackwards || undefined, ...style });
        // Backwards from 0.2 to 0.8 walks the long way round: rows follow every edge of it, all still inside.
        rows.forEach((row) => row.forEach((point) => expect(pointInPolygon(point, [{ x: 0, y: 0 }, { x: 10, y: 0 }, { x: 10, y: 10 }, { x: 0, y: 10 }])).toBe(true)));
        if (!isBackwards) rows.forEach((row, k) => row.forEach((point) => expect(point.y).toBeCloseTo(0.6 + k * 0.6, 6)));
      }
    }
  });

  it("keep their distance round a corner (mitred); a span from a place back to itself goes all round the piece", () => {
    const [row] = topstitchRows(square.start, square.outline, { from: { segment: 0, at: 0.5 }, to: { segment: 1, at: 0.5 }, rows: 1, inset: 1, gap: 1 });
    expect(row.some((point) => Math.abs(point.x - 9) < 1e-6 && Math.abs(point.y - 1) < 1e-6)).toBe(true);
    const [loop] = topstitchRows(square.start, square.outline, { from: { segment: 0, at: 0.5 }, to: { segment: 0, at: 0.5 }, rows: 1, inset: 1, gap: 1 });
    for (const corner of [{ x: 9, y: 1 }, { x: 9, y: 9 }, { x: 1, y: 9 }, { x: 1, y: 1 }]) expect(loop.some((point) => Math.hypot(point.x - corner.x, point.y - corner.y) < 1e-6)).toBe(true);
  });
});

/** Every row point of a topstitch on `piece` drawn on the cloth whose position is its own texture place: so 3D (x, y) is (u, v). */
function onCloth(kind: GarmentKind, pieceId: string, segment: number) {
  const spec = { ...DEFAULT_SPEC, kind };
  const pattern = draftPattern(spec);
  const design = designGarment(spec, pattern, buildMannequin(wearerOf(spec, { kind: "form", gender: "female", display: "shoulders", pose: "relaxed" })));
  const parts = drapedParts(design, cutGarment(design, DRAPE_PARTICLE_DISTANCE), new Float64Array(0));
  const piece = pattern.pieces.find(({ id }) => id === pieceId)!;
  const rows = topstitchRows(piece.start, piece.outline, { from: { segment, at: 0.1 }, to: { segment, at: 0.9 }, rows: 1, inset: 1, gap: 1 });
  const corners = [piece.start, ...piece.outline.map(({ to }) => to)], xs = corners.map(({ x }) => x), ys = corners.map(({ y }) => y);
  return parts.filter((part) => part.pieceId === pieceId).map((part) => {
    const count = part.uv.length / 2, position = Array.from({ length: count * 3 }, (_, i) => (i % 3 === 2 ? 0 : part.uv[Math.floor(i / 3) * 2 + (i % 3)]));
    const band = part.finish === "band" ? { low: Math.min(...ys), high: Math.max(...ys) } : undefined;
    const runs = drapedTopstitch({ uv: part.uv, position, index: part.index, count }, rows, { cut: piece.cut, start: piece.start, xRange: [Math.min(...xs), Math.max(...xs)], band });
    return { key: part.key, rows: rows[0], runs, band, uv: part.uv };
  });
}
/** Is every 3D point where the row's 2D points lie with x taken as `sign`? */
const follows = (row: Point[], run: [number, number, number][], sign: number) =>
  run.every(([u, v]) => row.some((_, k) => k > 0 && Math.hypot(u * 100 - sign * row[k].x, -v * 100 - row[k].y) < 0.6 + Math.hypot(row[k].x - row[k - 1].x, row[k].y - row[k - 1].y)));

describe("topstitch on the draped cloth (G3)", () => {
  it("follows cloth that moves (the live cloth): its place is found once, then put where the cloth is now", () => {
    const layout = { uv: [0, 0, 0.1, 0, 0, -0.1], index: [0, 1, 2], count: 3 };
    const [run] = topstitchAnchors(layout, [[{ x: 1, y: 1 }, { x: 4, y: 3 }]], { cut: "single", start: { x: 0, y: 0 }, xRange: [0, 10] });
    const moved = [1, 2, 3, 1.1, 2, 3, 1, 1.9, 3]; // the triangle carried 1, 2, 3 m off: x as u, y as v
    const points = anchoredPoints(run, moved);
    run.forEach((_, i) => expect(points[i * 3 + 2]).toBeCloseTo(3, 6));
    expect([points[0], points[1]]).toEqual([expect.closeTo(1.01, 6), expect.closeTo(1.99, 6)]);
  });

  it("a tee front, cut on the fold, carries a hem topstitch on both halves", () => {
    const [front] = onCloth("tee", "front", 0);
    expect(front.runs.length).toBe(2);
    expect(follows(front.rows, front.runs[0], 1) && follows(front.rows, front.runs[1], -1)).toBe(true);
  });

  it("each sleeve and each trouser leg takes the row on the side it was cut (sleeves are turned back by their face, legs are not)", () => {
    for (const sleeve of onCloth("tee", "sleeve", 0)) expect(sleeve.runs.length > 0 && sleeve.runs.every((run) => follows(sleeve.rows, run, 1))).toBe(true);
    for (const leg of onCloth("pants", "pantsFront", 0)) {
      const sign = leg.key.endsWith("Right") ? -1 : 1;
      expect(leg.runs.length > 0 && leg.runs.every((run) => follows(leg.rows, run, sign))).toBe(true);
    }
  });

  it("a band (folded, both raw edges sewn on) carries the row on its outer half, as far from the seam as it lies from the nearer raw edge", () => {
    const bands = [...onCloth("tee", "neckband", 0), ...onCloth("skirt", "waistband", 0), ...onCloth("dress", "armholeBand", 0)];
    expect(bands.map(({ key }) => key).sort()).toEqual(["armholeBandLeft", "armholeBandRight", "neckband", "waistband"]);
    for (const { rows, runs, band, uv } of bands) {
      expect(runs.length).toBeGreaterThan(0);
      const vs = uv.filter((_, i) => i % 2 === 1), signY = Math.max(...vs) >= -Math.min(...vs) ? 1 : -1;
      // Every thread point is 1 cm (the inset) off the seam, whichever way the band stands.
      for (const run of runs) for (const [, v] of run) expect(signY * v * 100).toBeCloseTo(1, 1);
      expect(rows.every(({ y }) => Math.abs(Math.min(y - band!.low, band!.high - y) - 1) < 1e-6)).toBe(true);
    }
  });
});

describe("saved topstitches (G3)", () => {
  const stitch: Topstitch = { id: "topstitch-1", piece: "front", from: { segment: 0, at: 0 }, to: { segment: 0, at: 1 }, ...TOPSTITCH.defaults, rows: 2 };
  it("keeps a good one and refuses a broken colour, a fourth row or an unknown piece", () => {
    expect(savedTopstitchesSchema.parse({ kind: "tee", stitches: [stitch] })).toEqual({ kind: "tee", stitches: [stitch] });
    expect(savedTopstitchesSchema.safeParse({ kind: "tee", stitches: [{ ...stitch, colour: "gold" }] }).success).toBe(false);
    expect(savedTopstitchesSchema.safeParse({ kind: "tee", stitches: [{ ...stitch, rows: 4 }] }).success).toBe(false);
    expect(savedTopstitchesSchema.safeParse({ kind: "tee", stitches: [{ ...stitch, piece: "hood" }] }).success).toBe(false);
  });
});

describe("topstitches in the project file (G3)", () => {
  const stitches: SavedTopstitches = { kind: "tee", stitches: [{ id: "topstitch-3", piece: "sleeve", from: { segment: 3, at: 0 }, to: { segment: 3, at: 1 }, ...TOPSTITCH.defaults, rows: 3, colour: "#c0392b" }] };
  const made: StudioSnapshot = { ...newProjectSnapshot({ kind: "form", gender: "female", display: "shoulders", pose: "relaxed" }), topstitches: stitches };
  it("opens with the topstitches it was saved with; a broken list is left off and the rest still opens", () => {
    const file = projectFileOf(made, "Jeans tee", new Date("2026-12-16T10:00:00Z"));
    const read = readProjectFile(JSON.stringify(file));
    expect(read.ok && snapshotOfProject(read.project).topstitches).toEqual(stitches);
    const broken = readProjectFile(JSON.stringify({ ...file, topstitches: { kind: "tee", stitches: [{ id: "x" }] } }));
    expect(broken.ok && snapshotOfProject(broken.project).topstitches).toBeUndefined();
  });
});
