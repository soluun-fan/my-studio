import { describe, expect, it } from "vitest";
import { DEFAULT_SPEC } from "@/lib/constants";
import { designGarment } from "@/lib/garment/designGarment";
import { wearerOf } from "@/lib/garment/wearerOf";
import { buildMannequin } from "@/lib/mannequin/buildMannequin";
import { draftPattern } from "@/lib/pattern/draftPattern";
import { flattenOutline } from "@/lib/pattern/flattenOutline";
import { freePiecesSchema } from "@/lib/pattern/freePiecesSchema";
import { mirroredOutline } from "@/lib/pattern/mirroredOutline";
import { polylineLength } from "@/lib/pattern/polylineLength";
import { linkedSeams } from "@/lib/sewing/linkedSeams";
import type { FreePiece } from "@/types/freePiece";
import type { GarmentSpec, OutlineSegment, Point } from "@/types/pattern";
import type { Seam, SeamSide } from "@/types/sewing";

const MANNEQUIN = { kind: "form", gender: "male", display: "shoulders", pose: "relaxed" } as const;
/** A half front drawn by hand, wider at the hem: s1 top, s2 side, s3 hem, s4 centre (drawn upwards), one edge curved. */
const outline: OutlineSegment[] = [
  { kind: "line", to: { x: 20, y: 0 } },
  { kind: "cubic", c1: { x: 22, y: 15 }, c2: { x: 24, y: 30 }, to: { x: 25, y: 45 } },
  { kind: "line", to: { x: 0, y: 45 } },
  { kind: "line", to: { x: 0, y: 0 } },
];
const half = (id: FreePiece["id"], more: Partial<FreePiece> = {}): FreePiece =>
  ({ id, start: { x: 0, y: 0 }, outline, cut: "single", grainAngle: 5, allowance: 1, ...more });
const mirrorOf = (id: FreePiece["id"], of: FreePiece["id"], at: Point): FreePiece => ({ ...half(id), grainAngle: 0, allowance: 3, mirror: { of, at } });
const span = (piece: SeamSide["piece"], segment: number, more: Partial<SeamSide> = {}): SeamSide =>
  ({ piece, from: { segment, at: 0 }, to: { segment, at: 1 }, ...more });
const seam = (id: string, a: SeamSide[], b: SeamSide[], more: Partial<Seam> = {}): Seam => ({ id, a, b, from: "user", ...more });
const pointsOf = (piece: { start: Point; outline: OutlineSegment[] }) => flattenOutline(piece.start, piece.outline).points;
const area = (points: Point[]) => points.reduce((sum, p, k) => sum + p.x * points[(k + 1) % points.length].y - points[(k + 1) % points.length].x * p.y, 0) / 2;

describe("symmetric pattern with sewing (B7)", () => {
  it("mirrors left to right, keeps the winding, and puts segment k at n − 1 − k", () => {
    const mirrored = mirroredOutline({ x: 0, y: 0 }, outline, { x: 60, y: 10 });
    expect(mirrored.start).toEqual({ x: 60, y: 10 });
    expect(mirrored.outline.at(-1)!.to).toEqual(mirrored.start);
    const [source, copy] = [pointsOf({ start: { x: 0, y: 0 }, outline }), pointsOf(mirrored)];
    expect(area(copy)).toBeCloseTo(area(source), 6);
    const perimeter = (points: Point[]) => polylineLength([...points, points[0]]);
    expect(perimeter(copy)).toBeCloseTo(perimeter(source), 6);
    // The side (s2, curved) becomes segment 1 counted from the end, walked bottom to top.
    const side = mirrored.outline[outline.length - 1 - 1];
    expect(side.kind).toBe("cubic");
    expect(side.to).toEqual({ x: 60 - 20, y: 10 });
  });

  it("the mirror takes the source's outline, grain, cut and allowance, whatever it stores", () => {
    const spec: GarmentSpec = { ...DEFAULT_SPEC, freePieces: [half("free-1"), mirrorOf("free-2", "free-1", { x: 70, y: 0 })] };
    const pieces = draftPattern(spec).pieces;
    const [source, copy] = ["free-1", "free-2"].map((id) => pieces.find((piece) => piece.id === id)!);
    expect(copy.allowance).toBe(source.allowance);
    const sorted = (points: Point[]) => points.map(({ x, y }) => `${x.toFixed(6)},${y.toFixed(6)}`).sort();
    expect(sorted(pointsOf(copy).map(({ x, y }) => ({ x: 70 - x, y })))).toEqual(sorted(pointsOf(source)));
  });

  it("an edit on the source shows on its mirror; one on the mirror is dropped", () => {
    const freePieces = [half("free-1"), mirrorOf("free-2", "free-1", { x: 70, y: 0 })];
    const moved: GarmentSpec = { ...DEFAULT_SPEC, freePieces, pointMoves: { "free-1": { "s1>s2": { x: 4, y: 2 } }, "free-2": { "s0>s1": { x: 9, y: 9 } } } };
    const copy = draftPattern(moved).pieces.find(({ id }) => id === "free-2")!;
    const corners = [copy.start, ...copy.outline.map(({ to }) => to)];
    // The source's hem corner (25, 45) moved by (4, 2) shows mirrored; the mirror's own move of its (70, 45) corner is dropped.
    expect(corners).toContainEqual({ x: 70 - 29, y: 47 });
    expect(corners).toContainEqual({ x: 70, y: 45 });
  });

  it("a seam between linked pieces is sewn again on the mirrors; a centre seam and `linked: false` stay single", () => {
    const freePieces = [half("free-1"), mirrorOf("free-2", "free-1", { x: 70, y: 0 }), half("free-3", { start: { x: 0, y: 60 }, outline: outline.map((s) => ({ ...s, to: { x: s.to.x, y: s.to.y + 60 }, ...(s.kind === "cubic" ? { c1: { x: s.c1.x, y: s.c1.y + 60 }, c2: { x: s.c2.x, y: s.c2.y + 60 } } : {}) })) as OutlineSegment[] }), mirrorOf("free-4", "free-3", { x: 70, y: 60 })];
    const pattern = draftPattern({ ...DEFAULT_SPEC, freePieces });
    const side = seam("side", [span("free-1", 1)], [span("free-3", 1, { isBackwards: true })]);
    const centre = seam("centre", [span("free-1", 3)], [span("free-2", 0, { isBackwards: true })]);
    const single = seam("hem", [span("free-1", 2)], [span("free-3", 2)], { linked: false });
    const sewn = linkedSeams([side, centre, single], freePieces, pattern);
    expect(sewn.map(({ id }) => id)).toEqual(["side", "centre", "hem", "side~mirror"]);
    expect(sewn[3].a).toEqual([{ piece: "free-2", from: { segment: 2, at: 0 }, to: { segment: 2, at: 1 } }]);
    expect(sewn[3].b).toEqual([{ piece: "free-4", from: { segment: 2, at: 0 }, to: { segment: 2, at: 1 }, isBackwards: true }]);
    expect(linkedSeams(sewn, freePieces, pattern)).toHaveLength(4);
    const onLeft = seam("left", [span("free-1", 1, { copy: "left" })], [span("free-3", 1, { copy: "left", isBackwards: true })]);
    expect(linkedSeams([onLeft], freePieces, pattern)[1].a[0].copy).toBe("right");
  });

  it("the copied seam joins the mirrors' matching edges in the 3D garment, as long as the source's", () => {
    const freePieces = [half("free-1"), mirrorOf("free-2", "free-1", { x: 70, y: 0 })];
    const spec: GarmentSpec = { ...DEFAULT_SPEC, freePieces, seams: { added: [seam("top", [span("free-1", 0)], [span("free-1", 2)])], removed: [] } };
    const design = designGarment(spec, draftPattern(spec), buildMannequin(wearerOf(spec, MANNEQUIN)));
    const user = design.seams.filter(({ a }) => a[0].startsWith("free-"));
    expect(user).toHaveLength(2);
    const lengthOf = ([key, name]: [string, string]) => polylineLength(design.pieces.find((p) => p.key === key)!.edges.find((e) => e.name === name)!.points);
    expect(lengthOf(user[1].a)).toBeCloseTo(lengthOf(user[0].a), 6);
    expect(lengthOf(user[1].b)).toBeCloseTo(lengthOf(user[0].b), 6);
  });

  it("the schema accepts a mirror of a drawn piece, not of a missing piece, itself or another mirror", () => {
    const ok = [half("free-1"), mirrorOf("free-2", "free-1", { x: 70, y: 0 })];
    expect(freePiecesSchema.safeParse(ok).success).toBe(true);
    expect(freePiecesSchema.safeParse([half("free-1"), mirrorOf("free-2", "free-9", { x: 0, y: 0 })]).success).toBe(false);
    expect(freePiecesSchema.safeParse([mirrorOf("free-1", "free-1", { x: 0, y: 0 })]).success).toBe(false);
    expect(freePiecesSchema.safeParse([...ok, mirrorOf("free-3", "free-2", { x: 0, y: 0 })]).success).toBe(false);
  });
});
