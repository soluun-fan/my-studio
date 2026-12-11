import { describe, expect, it } from "vitest";
import { DEEL_DEMO_INPUT } from "@/lib/deel/deelDemoInput";
import { deelGarmentPieces } from "@/lib/deel/deelGarmentPieces";
import { DEEL_PATTERN_SETTINGS } from "@/lib/deel/deelPatternSettings";
import { draftDeel } from "@/lib/deel/draftDeel";
import type { Point } from "@/types/pattern";

const draft = draftDeel(DEEL_DEMO_INPUT);
const { allowances } = DEEL_PATTERN_SETTINGS;
const box = (points: Point[]) => ({
  minX: Math.min(...points.map((p) => p.x)),
  maxX: Math.max(...points.map((p) => p.x)),
  minY: Math.min(...points.map((p) => p.y)),
  maxY: Math.max(...points.map((p) => p.y)),
});
const byId = (pieces: ReturnType<typeof deelGarmentPieces>, id: string) => pieces.find((piece) => piece.id === id)!;

describe("deel garment pieces (the quarter unfolded into what is cut)", () => {
  const pieces = deelGarmentPieces(draft, { hemFlare: null, cuffBand: true, collar: true }, allowances);
  const { A2, B, H } = draft.points;

  it("has every piece, finite, with the cut line outside the sewing line", () => {
    expect(pieces.map((piece) => piece.id)).toEqual(["back", "outerFront", "innerFront", "collar", "collarInterfacing", "cuff"]);
    // The interfacing is cut to the finished shape, with no allowance.
    expect(byId(pieces, "collarInterfacing").cut).toEqual(byId(pieces, "collar").net);
    for (const piece of pieces.filter((each) => each.id !== "collarInterfacing")) {
      for (const p of [...piece.net, ...piece.cut]) expect(Number.isFinite(p.x) && Number.isFinite(p.y)).toBe(true);
      const net = box(piece.net);
      const cut = box(piece.cut);
      expect(cut.minX).toBeLessThan(net.minX);
      expect(cut.maxX).toBeGreaterThan(net.maxX);
      expect(cut.maxY).toBeGreaterThan(net.maxY);
    }
  });

  it("unfolds the back and the inner front from the quarter", () => {
    const back = box(byId(pieces, "back").net);
    expect(back.minX).toBeCloseTo(-A2.x, 1);
    expect(back.maxX).toBeCloseTo(A2.x, 1);
    expect(back.maxY).toBeCloseTo(B.y, 1);
    const inner = box(byId(pieces, "innerFront").net);
    expect(inner.minX).toBeCloseTo(0, 1);
    expect(inner.maxX).toBeCloseTo(A2.x, 1);
  });

  it("gives the outer front its own half plus the энгэр flap to the far side seam", () => {
    const outer = byId(pieces, "outerFront").net;
    const span = box(outer);
    expect(span.minX).toBeCloseTo(-A2.x, 1);
    expect(span.maxX).toBeCloseTo(H.x, 1);
    expect(outer.some((p) => p.x > 0 && p.y < draft.points.C2.y)).toBe(true);
  });

  it("sizes the band cuff from the sleeve end and leaves it out when the photo shows none", () => {
    const cuff = box(byId(pieces, "cuff").net);
    expect(cuff.maxX - cuff.minX).toBeCloseTo(2 * draft.points.D.y, 1);
    expect(cuff.maxY - cuff.minY).toBeCloseTo(2 * DEEL_PATTERN_SETTINGS.cuffBandDepth, 1);
    const plain = deelGarmentPieces(draft, { hemFlare: null, cuffBand: false, collar: false }, allowances);
    expect(plain.map((piece) => piece.id)).toEqual(["back", "outerFront", "innerFront"]);
  });
});
