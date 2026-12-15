import { describe, expect, it } from "vitest";
import { specSchema } from "@/app/(main)/studio/_features/specSchema";
import { withPointMoved } from "@/app/(main)/studio/_features/withPointMoved";
import { DEFAULT_SPEC } from "@/lib/constants";
import { designGarment } from "@/lib/garment/designGarment";
import { buildMannequin } from "@/lib/mannequin/buildMannequin";
import { applyGarmentKind } from "@/lib/pattern/applyGarmentKind";
import { draftPattern } from "@/lib/pattern/draftPattern";
import { edgeLength } from "@/lib/pattern/edgeLength";
import { outlineVertices } from "@/lib/pattern/outlineVertices";
import type { GarmentSpec, PointMoves } from "@/types/pattern";
import type { ClothPieceId } from "@/types/freePiece";

const pieceOf = (spec: GarmentSpec, id: ClothPieceId) => draftPattern(spec).pieces.find((piece) => piece.id === id)!;
const pointsOf = (spec: GarmentSpec, id: ClothPieceId) => Object.fromEntries(outlineVertices(pieceOf(spec, id)).map((vertex) => [vertex.name, vertex.at]));
const moved = (spec: GarmentSpec, pointMoves: PointMoves): GarmentSpec => ({ ...spec, pointMoves });

// CLO's Edit Pattern: outline points dragged in 2D, kept as offsets over the draft (2026-12-15).
describe("a point moved by hand", () => {
  it.each(["tee", "dress", "skirt", "pants"] as const)("moves exactly that point of a %s, and no other", (kind) => {
    const spec = applyGarmentKind(DEFAULT_SPEC, kind);
    const id = draftPattern(spec).pieces[0].id;
    const vertex = outlineVertices(pieceOf(spec, id)).find((candidate) => !candidate.isOnFold)!;
    const before = pointsOf(spec, id);
    const after = pointsOf(moved(spec, { [id]: { [vertex.name]: { x: 1.5, y: -2 } } }), id);
    for (const [name, at] of Object.entries(before)) {
      const expected = name === vertex.name ? { x: at.x + 1.5, y: at.y - 2 } : at;
      expect(after[name].x).toBeCloseTo(expected.x, 9);
      expect(after[name].y).toBeCloseTo(expected.y, 9);
    }
  });

  it("a point on the fold moves only along it", () => {
    const after = pointsOf(moved(DEFAULT_SPEC, { front: { "fold>neck": { x: 3, y: 1 } } }), "front");
    const before = pointsOf(DEFAULT_SPEC, "front");
    expect(after["fold>neck"]).toEqual({ x: 0, y: before["fold>neck"].y + 1 });
  });

  it("is kept when the garment is drafted to other measurements", () => {
    const bigger = { ...DEFAULT_SPEC, measurements: { ...DEFAULT_SPEC.measurements, chest: DEFAULT_SPEC.measurements.chest + 8 } };
    const drafted = pointsOf(bigger, "front")["shoulder>armhole"];
    const edited = pointsOf(moved(bigger, { front: { "shoulder>armhole": { x: 1, y: 0.5 } } }), "front")["shoulder>armhole"];
    expect(edited.x - drafted.x).toBeCloseTo(1, 9);
    expect(edited.y - drafted.y).toBeCloseTo(0.5, 9);
  });

  it("a name the piece does not have changes nothing", () => {
    expect(draftPattern(moved(DEFAULT_SPEC, { front: { "nowhere>at-all": { x: 5, y: 5 } } })).pieces).toEqual(draftPattern(DEFAULT_SPEC).pieces);
  });
});

describe("seams sewn together stay matched or are reported", () => {
  it("moving the front shoulder tip alone reports the shoulder seams unequal", () => {
    const edited = draftPattern(moved(DEFAULT_SPEC, { front: { "shoulder>armhole": { x: 2, y: 0 } } }));
    const front = edited.pieces.find((piece) => piece.id === "front")!, back = edited.pieces.find((piece) => piece.id === "back")!;
    const gap = Math.abs(edgeLength(front, "shoulder") - edgeLength(back, "shoulder"));
    expect(gap).toBeGreaterThan(1);
    expect(edited.seamMismatch).toBeCloseTo(draftPattern(DEFAULT_SPEC).seamMismatch + gap, 6);
  });

  it("moving front and back alike keeps them matched", () => {
    const same = { "side>side": { x: -1.5, y: 0 } };
    expect(draftPattern(moved(DEFAULT_SPEC, { front: same, back: same })).seamMismatch).toBeCloseTo(draftPattern(DEFAULT_SPEC).seamMismatch, 6);
  });

  it("a trouser's own inside-leg difference is not counted, only what the edit adds", () => {
    const trousers = applyGarmentKind(DEFAULT_SPEC, "pants");
    const edited = draftPattern(moved(trousers, { pantsFront: { "hem>inseam": { x: 0, y: 1 } } }));
    expect(edited.seamMismatch).toBeGreaterThan(0.5);
    expect(edited.seamMismatch).toBeLessThan(1.5);
  });

  it("an armhole moved deeper is measured again against the sleeve cap", () => {
    const drafted = draftPattern(DEFAULT_SPEC);
    const deeper = draftPattern(moved(DEFAULT_SPEC, { front: { "armhole>side": { x: 0, y: 2 } }, back: { "armhole>side": { x: 0, y: 2 } } }));
    expect(deeper.armholeLength).toBeGreaterThan(drafted.armholeLength + 1.5);
    expect(deeper.sleeveCapLength).toBe(drafted.sleeveCapLength);
  });
});

describe("moved points come in checked", () => {
  it("the drape service takes them, within reach of the draft", () => {
    expect(specSchema.safeParse(moved(DEFAULT_SPEC, { front: { "side>side": { x: -2, y: 1 } } })).success).toBe(true);
    expect(specSchema.safeParse(moved(DEFAULT_SPEC, { front: { "side>side": { x: -200, y: 1 } } })).success).toBe(false);
    expect(specSchema.safeParse(moved(DEFAULT_SPEC, { collar: { "side>side": { x: 1, y: 1 } } } as PointMoves)).success).toBe(false);
  });

  it("another kind of garment leaves them behind", () => {
    expect(applyGarmentKind(moved(DEFAULT_SPEC, { front: { "side>side": { x: 1, y: 0 } } }), "dress").pointMoves).toBeUndefined();
  });
});

describe("the 3D garment is cut from the edited pattern", () => {
  it("the front's side seam starts where its moved underarm point went", () => {
    const mannequin = buildMannequin({ measurements: DEFAULT_SPEC.measurements, mannequin: { kind: "form", gender: "female", display: "shoulders", pose: "relaxed" } });
    const sideOf = (spec: GarmentSpec) => designGarment(spec, draftPattern(spec), mannequin).pieces.find((piece) => piece.key === "front")!.edges.find((edge) => edge.name === "sideLeft")!;
    const [drafted, edited] = [sideOf(DEFAULT_SPEC), sideOf(moved(DEFAULT_SPEC, { front: { "armhole>side": { x: 2, y: 0 } } }))];
    const ends = (edge: typeof drafted) => [edge.points[0], edge.points.at(-1)!].sort((a, b) => a.y - b.y)[0];
    expect(ends(edited).x - ends(drafted).x).toBeCloseTo(0.02, 6);
  });
});

describe("dragging and putting back a point", () => {
  it("keeps one offset per point, and nothing once every point is back", () => {
    const once = withPointMoved(DEFAULT_SPEC, "front", "side>side", { x: 1, y: 0 });
    const twice = withPointMoved(once, "back", "side>side", { x: 1, y: 0 });
    expect(twice.pointMoves).toEqual({ front: { "side>side": { x: 1, y: 0 } }, back: { "side>side": { x: 1, y: 0 } } });
    const back = withPointMoved(withPointMoved(twice, "front", "side>side", null), "back", "side>side", { x: 0, y: 0 });
    expect(back.pointMoves).toBeUndefined();
  });
});

describe("the edited pattern's layout", () => {
  it("a piece that grew pushes the pieces right of it along, so none overlap", () => {
    const edited = draftPattern(moved(DEFAULT_SPEC, { front: { "side>hem": { x: 12, y: 0 } } }));
    const [front, back] = ["front", "back"].map((id) => edited.pieces.find((piece) => piece.id === id)!);
    expect(back.origin.x).toBeGreaterThanOrEqual(front.origin.x + front.bounds.maxX - front.bounds.minX);
    expect(edited.width).toBeGreaterThan(draftPattern(DEFAULT_SPEC).width + 11);
  });
});
