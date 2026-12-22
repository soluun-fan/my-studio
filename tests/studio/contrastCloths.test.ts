import { describe, expect, it } from "vitest";
import { DEFAULT_SPEC } from "@/lib/constants";
import { estimateFabrics } from "@/lib/colourParts/estimateFabrics";
import { applyGarmentKind } from "@/lib/pattern/applyGarmentKind";
import { draftPattern } from "@/lib/pattern/draftPattern";
import { estimateYardage } from "@/lib/pattern/estimateYardage";
import { withTrimDyes } from "@/lib/pattern/withTrimDyes";

// Seamstress review 2026-12-23: pieces given another colour on Parts & colours (D-80) were still counted in the garment's cloth,
// and no second cloth was listed to buy.
describe("fabric for pieces cut in another colour (D-90)", () => {
  it("one colour: the estimate is unchanged", () => {
    const pattern = draftPattern(DEFAULT_SPEC);
    expect(estimateFabrics(pattern, undefined)).toEqual(estimateYardage(pattern));
  });

  it("a deel's contrast edging and sash are a second and third cloth; its knot strips come from the edging's", () => {
    const spec = withTrimDyes({ ...applyGarmentKind(DEFAULT_SPEC, "deel"), style: { ...applyGarmentKind(DEFAULT_SPEC, "deel").style, hasSash: true } }, { trimHex: "#cc0000", beltHex: "#0000cc" });
    const pattern = draftPattern(spec), fabrics = estimateFabrics(pattern, spec.prints?.pieces);
    const red = fabrics.contrast!.find(({ dye }) => dye.hex === "#cc0000")!, blue = fabrics.contrast!.find(({ dye }) => dye.hex === "#0000cc")!;
    expect(red.pieces.map(({ id }) => id)).toEqual(expect.arrayContaining(["deelHemEdging", "deelButtonStrip", "deelLoopStrip"]));
    expect(blue.pieces.map(({ id }) => id)).toEqual(["sash"]);
    expect(red.meters).toBeGreaterThan(0);
    expect(fabrics.lengthCm).toBeLessThanOrEqual(estimateYardage(pattern).lengthCm);
  });

  it("a colour on a rib neckband alone asks for no second cloth", () => {
    const pattern = draftPattern(DEFAULT_SPEC);
    expect(estimateFabrics(pattern, { neckband: { hex: "#cc0000" } }).contrast).toBeUndefined();
  });
});
