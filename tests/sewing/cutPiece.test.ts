import { describe, expect, it } from "vitest";
import { DEFAULT_SPEC } from "@/lib/constants";
import { flattenOutline } from "@/lib/pattern/flattenOutline";
import { freePiecesSchema } from "@/lib/pattern/freePiecesSchema";
import { internalLinesSchema } from "@/lib/pattern/internalLinesSchema";
import { cutPieceAlong } from "@/lib/sewing/cutPieceAlong";
import { pointOnOutline } from "@/lib/sewing/pointOnOutline";
import { seamEditsSchema } from "@/lib/sewing/seamEditsSchema";
import type { FreePiece } from "@/types/freePiece";
import type { InternalLine } from "@/types/internalLines";
import type { GarmentSpec, OutlineSegment, Point } from "@/types/pattern";
import type { SeamSide } from "@/types/sewing";

/** A 20 × 30 cm rectangle drawn by hand: s1 top, s2 right, s3 bottom (drawn right to left), s4 left. */
const rectangle: FreePiece = {
  id: "free-1", name: "Panel", start: { x: 0, y: 0 }, cut: "pair", grainAngle: 15, allowance: 1,
  outline: [{ kind: "line", to: { x: 20, y: 0 } }, { kind: "line", to: { x: 20, y: 30 } }, { kind: "line", to: { x: 0, y: 30 } }, { kind: "line", to: { x: 0, y: 0 } }],
};
const lineOf = (id: InternalLine["id"], start: Point, path: OutlineSegment[], more: Partial<InternalLine> = {}): InternalLine =>
  ({ id, piece: "free-1", start, path, isClosed: false, use: "cut", ...more });
/** Down the middle, top to bottom. */
const middle = lineOf("line-1", { x: 10, y: 0 }, [{ kind: "line", to: { x: 10, y: 30 } }]);
const specOf = (more: Partial<GarmentSpec> = {}, lines = [middle]): GarmentSpec => ({ ...DEFAULT_SPEC, freePieces: [rectangle], internalLines: lines, ...more });
const area = ({ start, outline }: FreePiece) => {
  const points = flattenOutline(start, outline).points;
  return Math.abs(points.reduce((sum, p, i) => { const q = points[(i + 1) % points.length]; return sum + p.x * q.y - q.x * p.y; }, 0)) / 2;
};
const cut = (spec: GarmentSpec, mode: "cut" | "cutAndSew" = "cut", line: InternalLine["id"] = "line-1") => {
  const result = cutPieceAlong(spec, line, mode);
  if (!result.isCut) throw new Error(result.reason);
  return result;
};
const pieceOf = (spec: GarmentSpec, id: string) => spec.freePieces!.find((piece) => piece.id === id)!;
const at = (spec: GarmentSpec, side: SeamSide, end: "from" | "to") => {
  const piece = pieceOf(spec, side.piece);
  return pointOnOutline(piece.start, piece.outline, side[end])!;
};
const close = (a: Point, b: Point) => { expect(a.x).toBeCloseTo(b.x, 6); expect(a.y).toBeCloseTo(b.y, 6); };

describe("cut a drawn piece along a cut line (B9)", () => {
  it("plain Cut: two closed pieces that tile the old one, keeping cut, grain and allowance; the line is used up", () => {
    const { spec, halves, seam } = cut(specOf());
    expect(seam).toBeNull();
    expect(halves).toEqual(["free-1", "free-2"]);
    expect(spec.freePieces).toHaveLength(2);
    expect(freePiecesSchema.safeParse(spec.freePieces).success).toBe(true);
    for (const piece of spec.freePieces!) {
      expect(area(piece)).toBeCloseTo(300, 9);
      expect([piece.cut, piece.grainAngle, piece.allowance]).toEqual(["pair", 15, 1]);
    }
    expect(spec.freePieces!.map(({ name }) => name)).toEqual(["Panel 1", "Panel 2"]);
    expect(spec.internalLines).toEqual([]);
    expect(spec.seams).toBeUndefined();
  });

  it("Cut & Sew: a seam along the two cut edges, the same points meeting", () => {
    const { spec, seam } = cut(specOf(), "cutAndSew");
    expect(seam).toBe("cut~line-1");
    expect(seamEditsSchema.safeParse(spec.seams).success).toBe(true);
    const sewn = spec.seams!.added.find(({ id }) => id === seam)!;
    const [a, b] = [sewn.a[0], sewn.b[0]];
    expect(a.piece).not.toBe(b.piece);
    close(at(spec, a, "from"), at(spec, b, "from"));
    close(at(spec, a, "to"), at(spec, b, "to"));
    const ends = [at(spec, a, "from"), at(spec, a, "to")].sort((p, q) => p.y - q.y);
    close(ends[0], { x: 10, y: 0 });
    close(ends[1], { x: 10, y: 30 });
  });

  it("the larger half keeps the piece's id", () => {
    const off = lineOf("line-1", { x: 5, y: 0 }, [{ kind: "line", to: { x: 5, y: 30 } }]);
    const { spec, halves } = cut(specOf({}, [off]));
    expect(halves).toEqual(["free-1", "free-2"]);
    expect(area(pieceOf(spec, "free-1"))).toBeCloseTo(450, 9);
    expect(area(pieceOf(spec, "free-2"))).toBeCloseTo(150, 9);
  });

  it("a curved cut line and a curved outline: the halves still tile the piece", () => {
    const rounded: FreePiece = { ...rectangle, outline: [rectangle.outline[0], { kind: "cubic", c1: { x: 26, y: 10 }, c2: { x: 26, y: 20 }, to: { x: 20, y: 30 } }, ...rectangle.outline.slice(2)] };
    const whole = area(rounded);
    const curve = lineOf("line-1", { x: 0, y: 12 }, [{ kind: "cubic", c1: { x: 8, y: 4 }, c2: { x: 16, y: 24 }, to: { x: 24.3, y: 18 } }]);
    const { spec } = cut({ ...specOf({}, [curve]), freePieces: [rounded] });
    const [one, two] = spec.freePieces!;
    expect(area(one) + area(two)).toBeCloseTo(whole, 0);
    expect(one.outline.some(({ kind }) => kind === "cubic")).toBe(true);
  });

  it("bakes the piece's point moves into the halves and drops them", () => {
    const { spec } = cut(specOf({ pointMoves: { "free-1": { "s1>s2": { x: 4, y: 0 } } } }));
    expect(spec.pointMoves).toBeUndefined();
    const right = spec.freePieces!.find((piece) => piece.outline.some(({ to }) => Math.abs(to.x - 24) < 1e-9));
    expect(right).toBeDefined();
  });

  it("other lines on the piece go to the half holding them; lines on other pieces stay", () => {
    const guide = lineOf("line-2", { x: 14, y: 5 }, [{ kind: "line", to: { x: 18, y: 25 } }], { use: "guide" });
    const elsewhere = lineOf("line-3", { x: 0, y: 0 }, [{ kind: "line", to: { x: 1, y: 1 } }], { piece: "front", use: "guide" });
    const { spec } = cut(specOf({}, [middle, guide, elsewhere]));
    expect(internalLinesSchema.safeParse(spec.internalLines).success).toBe(true);
    const right = spec.freePieces!.find((piece) => piece.outline.some(({ to }) => to.x === 20))!;
    expect(spec.internalLines).toEqual([{ ...guide, piece: right.id }, elsewhere]);
  });
});
