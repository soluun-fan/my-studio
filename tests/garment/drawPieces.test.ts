import { describe, expect, it } from "vitest";
import { DEFAULT_SPEC } from "@/lib/constants";
import { designGarment } from "@/lib/garment/designGarment";
import { wearerOf } from "@/lib/garment/wearerOf";
import { buildMannequin } from "@/lib/mannequin/buildMannequin";
import { boxOutline } from "@/lib/pattern/boxOutline";
import { draftPattern } from "@/lib/pattern/draftPattern";
import { drawnOutline } from "@/lib/pattern/drawnOutline";
import { freePiecesSchema } from "@/lib/pattern/freePiecesSchema";
import { outlineVertices } from "@/lib/pattern/outlineVertices";
import { nextFreePieceId } from "@/app/(main)/studio/_features/nextFreePieceId";
import { withoutFreePiece } from "@/app/(main)/studio/_features/withoutFreePiece";
import type { FreePiece } from "@/types/freePiece";
import type { GarmentSpec } from "@/types/pattern";

const MANNEQUIN = { kind: "body", gender: "female", display: "full", pose: "relaxed" } as const;
const piece = (shape: Pick<FreePiece, "start" | "outline">, id: FreePiece["id"] = "free-1"): FreePiece =>
  ({ id, ...shape, cut: "single", grainAngle: 0, allowance: 1, name: "Panel" });
const closes = ({ start, outline }: Pick<FreePiece, "start" | "outline">) => outline.at(-1)!.to.x === start.x && outline.at(-1)!.to.y === start.y;

describe("drawing new pieces (B3)", () => {
  it("closes polygons, rectangles and ellipses; curve points give curves, corners lines", () => {
    const polygon = drawnOutline([{ at: { x: 0, y: 0 }, isCurve: false }, { at: { x: 20, y: 0 }, isCurve: true }, { at: { x: 20, y: 30 }, isCurve: false }, { at: { x: 0, y: 30 }, isCurve: false }]);
    expect(closes(polygon)).toBe(true);
    expect(polygon.outline.map((segment) => segment.kind)).toEqual(["cubic", "cubic", "line", "line"]);
    for (const shape of ["rectangle", "ellipse"] as const) expect(closes(boxOutline(shape, { x: 5, y: 5 }, 30, 20))).toBe(true);
  });

  it("a drawn piece lies on the sheet where it was drawn, with a name, a grain line and an allowance", () => {
    const spec: GarmentSpec = { ...DEFAULT_SPEC, freePieces: [piece(boxOutline("rectangle", { x: 200, y: 10 }, 30, 20))] };
    const pattern = draftPattern(spec);
    const drawn = pattern.pieces.find(({ id }) => id === "free-1")!;
    expect(drawn.name).toBe("Panel");
    expect(drawn.bounds.minX).toBeCloseTo(199, 5);
    expect(drawn.origin).toEqual({ x: drawn.bounds.minX, y: drawn.bounds.minY });
    expect(pattern.width).toBeGreaterThanOrEqual(drawn.bounds.maxX);
    expect(drawn.grainline.from.x).toBeCloseTo(drawn.grainline.to.x, 6);
  });

  it("points moved on a drawn piece reach the 3D cut, and deleting it takes its edits away", () => {
    const shape = boxOutline("rectangle", { x: 0, y: 0 }, 30, 20);
    const corner = outlineVertices({ ...shape, id: "free-1", cut: "single", notches: [], grainline: { from: shape.start, to: shape.start }, labelAt: shape.start, dimensions: [] })[1].name;
    const spec: GarmentSpec = { ...DEFAULT_SPEC, freePieces: [piece(shape)], pointMoves: { "free-1": { [corner]: { x: 5, y: 0 } } } };
    const cut = designGarment(spec, draftPattern(spec), buildMannequin(wearerOf(spec, MANNEQUIN))).pieces.find(({ key }) => key === "free-1")!;
    const width = (points: { x: number }[]) => Math.max(...points.map(({ x }) => x)) - Math.min(...points.map(({ x }) => x));
    expect(width(cut.edges.flatMap((edge) => edge.points))).toBeCloseTo(0.35, 3);
    const gone = withoutFreePiece(spec, "free-1");
    expect(gone.freePieces).toBeUndefined();
    expect(gone.pointMoves).toBeUndefined();
  });

  it("never reuses an id, and the schema refuses open outlines and repeated ids", () => {
    expect(nextFreePieceId([piece(boxOutline("rectangle", { x: 0, y: 0 }, 9, 9), "free-3")])).toBe("free-4");
    const square = piece(boxOutline("rectangle", { x: 0, y: 0 }, 10, 10));
    expect(freePiecesSchema.safeParse([square]).success).toBe(true);
    expect(freePiecesSchema.safeParse([square, square]).success).toBe(false);
    expect(freePiecesSchema.safeParse([{ ...square, outline: square.outline.slice(0, 3) }]).success).toBe(false);
  });
});
