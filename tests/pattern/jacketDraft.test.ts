import { describe, expect, it } from "vitest";
import { DEFAULT_SPEC } from "@/lib/constants";
import { applyGarmentKind } from "@/lib/pattern/applyGarmentKind";
import { calcJacketBlock } from "@/lib/pattern/calcJacketBlock";
import { draftPattern } from "@/lib/pattern/draftPattern";
import { edgeLength } from "@/lib/pattern/edgeLength";
import type { Fit, GarmentSpec, PatternPiece, PieceId, StyleOptions } from "@/types/pattern";

// D-60: the flat overgarment block, ALD p.142 (docs/drafting/flat-woven-blocks.md), at the book's own size: bust 88, sleeve 58.5.
const base = applyGarmentKind(DEFAULT_SPEC, "jacket");
const jacket = (style: Partial<StyleOptions> = {}, chest = 88): GarmentSpec => ({ ...base, style: { ...base.style, ...style }, measurements: { ...base.measurements, chest, sleeve: 58.5 } });
const pieceOf = (spec: GarmentSpec, id: PieceId) => draftPattern(spec).pieces.find((piece) => piece.id === id) as PatternPiece;

describe("the casual jacket's draft (D-60)", () => {
  it("puts the block's points where ALD p.142 says, for the jacket and the roomier overgarment", () => {
    const block = calcJacketBlock(jacket({ fit: "regular" }));
    expect(block.waistY).toBeCloseTo(44, 6);
    expect([block.p6.y, block.p8.x, block.p8.y]).toEqual([2, 26.5, 27]);
    expect([block.p11.x, block.p16.y]).toEqual([expect.closeTo(7.8, 6), expect.closeTo(7.8, 6)]);
    expect([block.p13.x, block.p13.y]).toEqual([expect.closeTo(19.7, 6), expect.closeTo(14.5, 6)]);
    expect([block.p15.x, block.p15.y]).toEqual([expect.closeTo(21.2, 6), expect.closeTo(4.875, 6)]);
    expect([block.p17.x, block.p18.y]).toEqual([expect.closeTo(18.95, 6), expect.closeTo(5.625, 6)]);
    const wide = calcJacketBlock(jacket({ fit: "oversized" }));
    expect([wide.p8.x, wide.p8.y, wide.p13.x]).toEqual([29, 29, expect.closeTo(21.7, 6)]);
  });

  it("drafts a sleeve to the book's rules: head (6–7)/2 + 1 high, 0–2 = sleeve + 1, wrist ⅔ of the head's half + 0.5", () => {
    const sleeve = pieceOf(jacket(), "sleeve");
    const value = (kind: string) => sleeve.dimensions.find((dimension) => dimension.kind === kind)!.value;
    expect(value("cap")).toBeCloseTo(13.5, 6);
    expect(value("length")).toBeCloseTo(59.5, 6);
    const half = value("bicep") / 2;
    expect(edgeLength(sleeve, "hem")).toBeCloseTo(2 * ((2 / 3) * half + 0.5), 6);
    expect(Math.hypot(half, 13.5)).toBeCloseTo(edgeLength(pieceOf(jacket(), "back"), "armhole"), 1);
    expect(edgeLength(sleeve, "underarmFront")).toBeCloseTo(edgeLength(sleeve, "underarmBack"), 6);
  });

  it("matches every sewn seam at small and large sizes, in every fit, the sleeve head eased in, never stretched", () => {
    for (const chest of [76, 88, 104, 130]) for (const fit of ["slim", "regular", "oversized"] as Fit[]) {
      const pattern = draftPattern(jacket({ fit }, chest));
      expect(pattern.seamMismatch).toBeLessThan(0.05);
      const ease = pattern.sleeveCapLength - pattern.armholeLength;
      expect(ease, `ease at ${chest} ${fit}`).toBeGreaterThan(0);
      expect(ease, `ease at ${chest} ${fit}`).toBeLessThan(4);
    }
  });

  it("opens all the way down centre front: a pair of fronts with straps to the hem, or half a zip off each and a facing", () => {
    const buttoned = pieceOf(jacket(), "front"), zipped = pieceOf(jacket({ closure: "zip" }), "front");
    expect([buttoned.cut, zipped.cut]).toEqual(["pair", "pair"]);
    expect(Math.min(...buttoned.outline.map(({ to }) => to.x))).toBeCloseTo(1.5, 6);
    expect(Math.min(...zipped.outline.map(({ to }) => to.x))).toBeCloseTo(0.5, 6);
    const strap = pieceOf(jacket(), "placket");
    expect(strap.dimensions.find(({ kind }) => kind === "bandLength")!.value).toBeCloseTo(edgeLength(buttoned, "placket"), 6);
    const facing = pieceOf(jacket({ closure: "zip" }), "facing");
    expect(edgeLength(facing, "placket")).toBeCloseTo(edgeLength(zipped, "placket"), 6);
    expect(edgeLength(facing, "shoulder")).toBeCloseTo(4, 6);
    expect(edgeLength(facing, "hem")).toBeCloseTo(6, 6);
    expect(pieceOf(jacket({ closure: "zip" }), "placket")).toBeUndefined();
  });

  it("takes a rib band, stand, shirt collar or hood, a pocket, and a bomber's ribs within the finished length", () => {
    const ids = (style: Partial<StyleOptions>) => draftPattern(jacket(style)).pieces.map(({ id }) => id);
    expect(ids({})).toEqual(["back", "front", "sleeve", "neckband", "placket"]);
    expect(ids({ collar: "mandarin", closure: "zip" })).toEqual(["back", "front", "sleeve", "collar", "facing"]);
    expect(ids({ collar: "shirt", hasPocket: true })).toEqual(["back", "front", "sleeve", "collarStand", "collar", "placket", "pocket"]);
    expect(ids({ collar: "hood", closure: "zip" })).toEqual(["back", "front", "sleeve", "hood", "facing"]);
    expect(ids({ closure: "zip", hasCuffs: true })).toEqual(["back", "front", "sleeve", "neckband", "facing", "hemBand", "cuff"]);
    expect(calcJacketBlock(jacket()).length - calcJacketBlock(jacket({ hasCuffs: true })).length).toBeCloseTo(5, 6);
  });
});
