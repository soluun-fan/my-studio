import { describe, expect, it } from "vitest";
import { DEFAULT_SPEC } from "@/lib/constants";
import { applyGarmentKind } from "@/lib/pattern/applyGarmentKind";
import { calcBlazerBlock } from "@/lib/pattern/calcBlazerBlock";
import { draftPattern } from "@/lib/pattern/draftPattern";
import { edgeLength } from "@/lib/pattern/edgeLength";
import type { Fit, GarmentSpec, PatternPiece } from "@/types/pattern";

// D-68: ALD p.20 tailored jacket block, p.26 two-piece sleeve, ALDM ch.7 ref. 8 collar, p.129 allowances, p.130 lining; size 12 (bust 88).
const base = applyGarmentKind(DEFAULT_SPEC, "jacket");
const blazer = (fit: Fit = "regular", chest = 88): GarmentSpec => ({ ...base, style: { ...base.style, fit, jacketCut: "blazer" }, measurements: { ...base.measurements, chest, sleeve: 58.5, length: 66 } });
const pieceOf = (spec: GarmentSpec, id: string) => draftPattern(spec).pieces.find((piece) => piece.id === id) as PatternPiece;

describe("the blazer's draft (D-68)", () => {
  it("puts the block's points where ALD p.20 says at size 12", () => {
    const block = calcBlazerBlock(blazer());
    expect([block.armscyeY, block.waistY, block.p8.x, block.p14.x, block.p23.x, block.p29.x]).toEqual([25.75, 42.75, 18.2, 52, 31.3, 24.75]);
    expect(block.p12.x).toBeCloseTo(7.4, 6);
    expect(Math.hypot(block.p13.x - block.p12.x, block.p13.y)).toBeCloseTo(13.75, 6);
    const legs = [block.p21, block.p22].map((leg) => Math.hypot(leg.x - block.p25.x, leg.y - block.p25.y));
    expect(legs[0]).toBeCloseTo(legs[1], 6);
  });

  it("cuts body, two-piece sleeve, collars, facing and lining", () => {
    expect(draftPattern(blazer()).pieces.map(({ id }) => id)).toEqual(["back", "front", "topSleeve", "underSleeve", "underCollar", "topCollar", "facing", "liningBack", "liningFront", "liningTopSleeve", "liningUnderSleeve"]);
  });

  it("matches sewn seams within 0.5 at every size (shoulder net of the book's 0.5 ease) and the facing to the front edge", () => {
    for (const chest of [80, 88, 104, 116]) for (const fit of ["regular", "oversized"] as Fit[]) {
      const pattern = draftPattern(blazer(fit, chest));
      expect(pattern.seamMismatch, `${chest} ${fit}`).toBeLessThan(0.5);
      const ease = pattern.sleeveCapLength - pattern.armholeLength;
      expect(ease, `cap ease ${chest} ${fit}`).toBeGreaterThan(0.5);
      expect(ease, `cap ease ${chest} ${fit}`).toBeLessThan(3.5);
    }
    expect(edgeLength(pieceOf(blazer(), "facing"), "rever")).toBeCloseTo(edgeLength(pieceOf(blazer(), "front"), "rever"), 6);
  });

  it("gives the book's allowances: 4 on the body hem, 4.5 on the sleeve hem", () => {
    const front = pieceOf(blazer(), "front"), sleeve = pieceOf(blazer(), "topSleeve");
    expect(front.bounds.maxY - 66).toBeGreaterThan(3.9);
    expect(sleeve.bounds.maxY - 58.5).toBeCloseTo(4.5, 1);
  });
});
