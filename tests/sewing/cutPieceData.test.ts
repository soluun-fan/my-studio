import { describe, expect, it } from "vitest";
import { DEFAULT_SPEC } from "@/lib/constants";
import { designGarment } from "@/lib/garment/designGarment";
import { wearerOf } from "@/lib/garment/wearerOf";
import { buildMannequin } from "@/lib/mannequin/buildMannequin";
import { draftPattern } from "@/lib/pattern/draftPattern";
import { freePatternPiece } from "@/lib/pattern/freePatternPiece";
import { outlineSegments } from "@/lib/pattern/outlineSegments";
import { cutPieceAlong } from "@/lib/sewing/cutPieceAlong";
import { pointOnOutline } from "@/lib/sewing/pointOnOutline";
import type { FreePiece } from "@/types/freePiece";
import type { InternalLine } from "@/types/internalLines";
import type { GarmentSpec, Point } from "@/types/pattern";
import type { Seam, SeamSide } from "@/types/sewing";

/** A 20 × 30 cm rectangle (s1 top, s2 right, s3 bottom drawn right to left, s4 left) and a second piece to sew it to. */
const box = (id: FreePiece["id"], x: number): FreePiece => ({
  id, start: { x, y: 0 }, cut: "single", grainAngle: 0, allowance: 1,
  outline: [{ kind: "line", to: { x: x + 20, y: 0 } }, { kind: "line", to: { x: x + 20, y: 30 } }, { kind: "line", to: { x, y: 30 } }, { kind: "line", to: { x, y: 0 } }],
});
const middle: InternalLine = { id: "line-1", piece: "free-1", start: { x: 10, y: 0 }, path: [{ kind: "line", to: { x: 10, y: 30 } }], isClosed: false, use: "cut" };
const span = (piece: SeamSide["piece"], segment: number, from = 0, to = 1, more: Partial<SeamSide> = {}): SeamSide => ({ piece, from: { segment, at: from }, to: { segment, at: to }, ...more });
const specOf = (more: Partial<GarmentSpec>): GarmentSpec => ({ ...DEFAULT_SPEC, freePieces: [box("free-1", 0), box("free-2", 40)], internalLines: [middle], ...more });
const cut = (spec: GarmentSpec, mode: "cut" | "cutAndSew" = "cut") => {
  const result = cutPieceAlong(spec, "line-1", mode);
  if (!result.isCut) throw new Error(result.reason);
  return result.spec;
};
const pointAt = (spec: GarmentSpec, side: SeamSide, end: "from" | "to"): Point => {
  const piece = spec.freePieces!.find(({ id }) => id === side.piece)!;
  return pointOnOutline(piece.start, piece.outline, side[end])!;
};
const close = (a: Point, b: Point) => { expect(a.x).toBeCloseTo(b.x, 6); expect(a.y).toBeCloseTo(b.y, 6); };
const MANNEQUIN = { kind: "form", gender: "male", display: "shoulders", pose: "relaxed" } as const;

describe("a cut piece's seams, allowances and refusals (B9)", () => {
  it("a seam on one half moves to it, its ends where they were", () => {
    const side: Seam = { id: "side", from: "user", a: [span("free-1", 1)], b: [span("free-2", 3, 1, 0, { isBackwards: true })] };
    const spec = cut(specOf({ seams: { added: [side], removed: [] } }));
    const moved = spec.seams!.added[0];
    expect(moved.a).toHaveLength(1);
    close(pointAt(spec, moved.a[0], "from"), { x: 20, y: 0 });
    close(pointAt(spec, moved.a[0], "to"), { x: 20, y: 30 });
    expect(moved.b).toEqual(side.b);
  });

  it("a seam across the cut becomes a span on each half, joined end to end; backwards too", () => {
    const hem: Seam = { id: "hem", from: "user", a: [span("free-1", 2, 0.25, 0.75)], b: [span("free-2", 0, 0.75, 0.25, { isBackwards: true })] };
    const spec = cut(specOf({ seams: { added: [hem, { ...hem, id: "back", a: [span("free-1", 2, 0.75, 0.25, { isBackwards: true })] }], removed: [] } }));
    const [forwards, backwards] = spec.seams!.added;
    expect(forwards.a.map(({ piece }) => piece).sort()).toEqual(["free-1", "free-3"]);
    close(pointAt(spec, forwards.a[0], "from"), { x: 15, y: 30 });
    close(pointAt(spec, forwards.a[0], "to"), { x: 10, y: 30 });
    close(pointAt(spec, forwards.a[1], "from"), { x: 10, y: 30 });
    close(pointAt(spec, forwards.a[1], "to"), { x: 5, y: 30 });
    expect(backwards.a.every(({ isBackwards }) => isBackwards)).toBe(true);
    close(pointAt(spec, backwards.a[0], "from"), { x: 5, y: 30 });
    close(pointAt(spec, backwards.a[1], "to"), { x: 15, y: 30 });
  });

  it("per-edge allowances go to the parts of their edges, the corner style where the edge ends; cut edges take the piece's", () => {
    // Keyed by the point each edge starts at: s1>s2 starts the bottom (drawn right to left), s2>s3 the left side.
    const allowances = { "free-1": { "s1>s2": { width: 3, corner: "turnedBack" as const }, "s2>s3": { width: 2 } } };
    const spec = cut(specOf({ allowances }));
    const edgesOf = (id: FreePiece["id"]) => {
      const byKey = spec.allowances![id]!;
      return outlineSegments(freePatternPiece(spec.freePieces!.find((piece) => piece.id === id)!)).filter(({ start }) => byKey[start.name])
        .map(({ start, from, segment }) => ({ edge: from.y === 30 && segment.to.y === 30 ? "bottom" : from.x === 0 && segment.to.x === 0 ? "left" : "?", ...byKey[start.name] }));
    };
    expect(edgesOf("free-1")).toEqual([{ edge: "bottom", width: 3 }]);
    expect(edgesOf("free-3")).toEqual([{ edge: "bottom", width: 3, corner: "turnedBack" }, { edge: "left", width: 2 }]);
    expect(spec.allowances!["free-2"]).toBeUndefined();
  });

  it("cut & sew sews in the 3D design: the cut seam is not skipped and joins the two halves", () => {
    const spec = cut(specOf({}), "cutAndSew");
    const design = designGarment(spec, draftPattern(spec), buildMannequin(wearerOf(spec, MANNEQUIN)));
    const added = design.seams.filter(({ a, b }) => [a[0], b[0]].sort().join() === "free-1,free-3");
    expect(added).toHaveLength(1);
  });

  it("refuses with a reason, the spec left alone", () => {
    const tryLine = (line: Partial<InternalLine>, more: Partial<GarmentSpec> = {}) => {
      const spec = specOf({ internalLines: [{ ...middle, ...line }], ...more });
      const result = cutPieceAlong(spec, "line-1", "cut");
      return result.isCut ? "cut" : result.reason;
    };
    expect(tryLine({ use: "guide" })).toBe("not-a-cut-line");
    expect(tryLine({ start: { x: 10, y: 5 } })).toBe("end-off-edge");
    expect(tryLine({ path: [{ kind: "line", to: { x: 10, y: 25 } }] })).toBe("end-off-edge");
    expect(tryLine({ isClosed: true, path: [{ kind: "line", to: { x: 15, y: 15 } }, { kind: "line", to: { x: 10, y: 0 } }] })).toBe("closed-shape");
    expect(tryLine({ start: { x: 0, y: 5 }, path: [{ kind: "line", to: { x: 30, y: 15 } }, { kind: "line", to: { x: 0, y: 25 } }] })).toBe("leaves-piece");
    expect(tryLine({ path: [{ kind: "line", to: { x: 15, y: 15 } }, { kind: "line", to: { x: 10.2, y: 0 } }] })).toBe("ends-together");
    expect(tryLine({ piece: "front" })).toBe("not-a-drawn-piece");
    expect(tryLine({ start: { x: 0.05, y: 0 }, path: [{ kind: "line", to: { x: 0, y: 0.05 } }] })).toBe("ends-together");
    expect(cutPieceAlong(specOf({}), "line-9", "cut")).toEqual({ isCut: false, reason: "no-such-line" });
    expect(cutPieceAlong(specOf({}), "nonsense" as InternalLine["id"], "cut")).toEqual({ isCut: false, reason: "bad-request" });
  });
});
