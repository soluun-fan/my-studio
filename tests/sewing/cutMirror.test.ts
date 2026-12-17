import { describe, expect, it } from "vitest";
import { DEFAULT_SPEC } from "@/lib/constants";
import { draftPattern } from "@/lib/pattern/draftPattern";
import { freePiecesSchema } from "@/lib/pattern/freePiecesSchema";
import { cutPieceAlong } from "@/lib/sewing/cutPieceAlong";
import { pointOnOutline } from "@/lib/sewing/pointOnOutline";
import type { FreePiece } from "@/types/freePiece";
import type { InternalLine } from "@/types/internalLines";
import type { GarmentSpec, Point } from "@/types/pattern";
import type { Seam, SeamSide } from "@/types/sewing";

/** A 20 × 30 cm source (s1 top, s2 right, s3 bottom drawn right to left, s4 left) and its linked mirror to the left (B7). */
const source: FreePiece = {
  id: "free-1", name: "Front", start: { x: 0, y: 0 }, cut: "single", grainAngle: 0, allowance: 1,
  outline: [{ kind: "line", to: { x: 20, y: 0 } }, { kind: "line", to: { x: 20, y: 30 } }, { kind: "line", to: { x: 0, y: 30 } }, { kind: "line", to: { x: 0, y: 0 } }],
};
const mirror: FreePiece = { ...source, id: "free-2", name: "Front mirror", mirror: { of: "free-1", at: { x: -5, y: 0 } } };
const middle: InternalLine = { id: "line-1", piece: "free-1", start: { x: 10, y: 0 }, path: [{ kind: "line", to: { x: 10, y: 30 } }], isClosed: false, use: "cut" };
const span = (piece: SeamSide["piece"], segment: number, from: number, to: number): SeamSide => ({ piece, from: { segment, at: from }, to: { segment, at: to } });
/** Along the mirror's bottom (its segment 1, the source's 2 walked the other way), across where the cut lands. */
const hem: Seam = { id: "hem", from: "user", a: [span("free-2", 1, 0.25, 0.75)], b: [span("free-2", 0, 0.25, 0.75)] };
const spec: GarmentSpec = { ...DEFAULT_SPEC, freePieces: [source, mirror], internalLines: [middle], seams: { added: [hem], removed: [] }, pieceParticles: { "free-1": 8, "free-2": 8 } };
const placed = (of: GarmentSpec, side: SeamSide, end: "from" | "to"): Point => {
  const piece = draftPattern(of).pieces.find(({ id }) => id === side.piece)!;
  return pointOnOutline(piece.start, piece.outline, side[end])!;
};
const close = (a: Point, b: Point) => { expect(a.x).toBeCloseTo(b.x, 6); expect(a.y).toBeCloseTo(b.y, 6); };

describe("cutting a piece that has a linked mirror (B9 with B7)", () => {
  const result = cutPieceAlong(spec, "line-1", "cutAndSew");
  if (!result.isCut) throw new Error(result.reason);
  const cut = result.spec;

  it("the mirror is cut too: each half gets a mirror, lying exactly where the old mirror did", () => {
    expect(freePiecesSchema.safeParse(cut.freePieces).success).toBe(true);
    expect(cut.freePieces!.map(({ id, mirror: link }) => [id, link?.of])).toEqual([["free-1", undefined], ["free-3", undefined], ["free-2", "free-1"], ["free-4", "free-3"]]);
    const corners = (ids: string[]) => draftPattern(cut).pieces.filter(({ id }) => ids.includes(id))
      .flatMap(({ outline }) => outline.map(({ to }) => `${to.x.toFixed(6)},${to.y.toFixed(6)}`));
    const before = draftPattern(spec).pieces.find(({ id }) => id === "free-2")!.outline.map(({ to }) => `${to.x.toFixed(6)},${to.y.toFixed(6)}`);
    const after = new Set(corners(["free-2", "free-4"]));
    for (const corner of before) expect(after.has(corner)).toBe(true);
    expect(after.has("-15.000000,0.000000") && after.has("-15.000000,30.000000")).toBe(true);
  });

  it("a seam on the mirror across the cut becomes a span on each new mirror, its ends and the join where they were", () => {
    const moved = cut.seams!.added.find(({ id }) => id === "hem")!;
    expect(moved.a.map(({ piece }) => piece).sort()).toEqual(["free-2", "free-4"]);
    close(placed(cut, moved.a[0], "from"), placed(spec, hem.a[0], "from"));
    close(placed(cut, moved.a[1], "to"), placed(spec, hem.a[0], "to"));
    close(placed(cut, moved.a[0], "to"), placed(cut, moved.a[1], "from"));
    close(placed(cut, moved.a[0], "to"), { x: -15, y: 30 });
    expect(moved.b.map(({ piece }) => piece)).toEqual(["free-4"]);
    close(placed(cut, moved.b[0], "from"), placed(spec, hem.b[0], "from"));
    close(placed(cut, moved.b[0], "to"), placed(spec, hem.b[0], "to"));
  });

  it("new pieces take the particle distance of the piece they come from; a mirror cannot be cut itself", () => {
    expect(cut.pieceParticles).toEqual({ "free-1": 8, "free-2": 8, "free-3": 8, "free-4": 8 });
    const onMirror = { ...spec, internalLines: [{ ...middle, piece: "free-2" as const }] };
    expect(cutPieceAlong(onMirror, "line-1", "cut")).toEqual({ isCut: false, reason: "linked-mirror" });
  });
});
