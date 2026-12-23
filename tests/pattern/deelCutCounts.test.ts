import { describe, expect, it } from "vitest";
import { DEFAULT_SPEC } from "@/lib/constants";
import { patternDxf } from "@/lib/dxf/patternDxf";
import { patternText as en } from "@/lib/i18n/en/patternText";
import { patternText as mn } from "@/lib/i18n/mn/patternText";
import { markerCopies } from "@/lib/marker/markerCopies";
import { applyGarmentKind } from "@/lib/pattern/applyGarmentKind";
import { cutLabelOf } from "@/lib/pattern/cutLabelOf";
import { draftPattern } from "@/lib/pattern/draftPattern";
import { estimateYardage } from "@/lib/pattern/estimateYardage";
import { pieceArea } from "@/lib/pattern/pieceArea";
import { pieceCount } from "@/lib/pattern/pieceCount";
import type { DraftedPattern } from "@/types/pattern";

// D-95: the stand collar is outer + inner collar with interfacing on the outer (DT9 p.26, p.30; D-94), the sleeve edging one per sleeve.
const spec = applyGarmentKind(DEFAULT_SPEC, "deel");
const deel = draftPattern({ ...spec, style: { ...spec.style, deelCuff: undefined } });
const pieceOf = (id: string) => deel.pieces.find((piece) => piece.id === id)!;

// What every deel piece is cut as: docs/drafting/deel-sewing.md (DT11 p.112's list), DT9 p.28 (6 knots and 6 loops).
const COUNTS: Record<string, number> = {
  // D-97: the inner энгэр, cut once from the underarm leftovers (DT11 p.109).
  deelBody: 1, deelCollar: 2, deelInnerEnger: 1, deelCollarEdging: 1, deelOpeningEdging: 1, deelHemEdging: 1, deelSleeveEdging: 2,
  deelOpeningFacing: 1, deelHemFacing: 2, deelInnerHemFacing: 1, deelSleeveFacing: 2, deelButtonStrip: 6, deelLoopStrip: 6,
};

describe("the deel's cut counts", () => {
  it("each piece is cut as often as the books say", () => {
    expect(Object.fromEntries(deel.pieces.map((piece) => [piece.id, pieceCount(piece)]))).toEqual(COUNTS);
  });

  it("the collar prints two on the fold with one interfacing, the sleeve edging two", () => {
    expect(cutLabelOf(pieceOf("deelCollar"), en.cut)).toBe("CUT 2 ON FOLD + INTERFACING 1");
    expect(cutLabelOf(pieceOf("deelCollar"), mn.cut)).toBe("НУГАЛААН ДЭЭР 2 + ЖИЙРГЭВЧ 1");
    expect(cutLabelOf(pieceOf("deelSleeveEdging"), en.cut)).toBe("CUT 2");
    expect(cutLabelOf(pieceOf("deelBody"), en.cut)).toBe("CUT 1 ON FOLD");
  });

  it("the marker lays two whole collars and two sleeve edgings", () => {
    const collars = markerCopies([pieceOf("deelCollar")], { widthCm: 150 });
    expect(collars).toHaveLength(2);
    expect(collars.every((copy) => copy.polygons.length === 2)).toBe(true);
    expect(markerCopies([pieceOf("deelSleeveEdging")], { widthCm: 150 })).toHaveLength(2);
  });

  it("the DXF quantities agree, with the interfacing as its own line", () => {
    const dxf = patternDxf(deel, "deel");
    expect(dxf).toMatch(/Piece Name: deelCollar\n[\s\S]*?Quantity: 2\n[\s\S]*?Interfacing Quantity: 1/);
    expect(dxf).toMatch(/Piece Name: deelSleeveEdging\n[\s\S]*?Quantity: 2\n/);
  });

  it("the collar's cloth is two opened collars, and the estimate grows with the second collar", () => {
    const collar = pieceOf("deelCollar");
    expect(pieceArea(collar).cloth).toBeCloseTo(4 * pieceArea(collar).cut);
    const oneCollar: DraftedPattern = { ...deel, pieces: deel.pieces.map((piece) => piece.id === "deelCollar" ? { ...piece, copies: undefined } : piece) };
    expect(estimateYardage(deel).lengthCm).toBeGreaterThanOrEqual(estimateYardage(oneCollar).lengthCm);
  });

  it("the body's cloth is its quarter four times over", () => {
    expect(pieceArea(pieceOf("deelBody")).cloth).toBeCloseTo(4 * pieceArea(pieceOf("deelBody")).cut);
  });
});
