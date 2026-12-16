import { describe, expect, it } from "vitest";
import { DEFAULT_SPEC } from "@/lib/constants";
import { applyGarmentKind } from "@/lib/pattern/applyGarmentKind";
import { draftPattern } from "@/lib/pattern/draftPattern";
import type { Fit, GarmentSpec } from "@/types/pattern";

const dress = (fit: Fit, neckline: GarmentSpec["style"]["neckline"] = "crew"): GarmentSpec => {
  const spec = applyGarmentKind(DEFAULT_SPEC, "dress");
  return { ...spec, style: { ...spec.style, fit, neckline } };
};

describe("armhole band of the sleeveless dress (D-45)", () => {
  it("is cut twice, 85 % of the whole armhole, with its notch where the back armhole's share ends", () => {
    for (const fit of ["slim", "regular", "oversized"] as Fit[]) {
      const pattern = draftPattern(dress(fit));
      const band = pattern.pieces.find((piece) => piece.id === "armholeBand")!;
      expect(band.cut).toBe("pair");
      const length = band.dimensions.find((dimension) => dimension.kind === "bandLength")!.value;
      expect(length).toBeCloseTo(pattern.armholeLength * 0.85, 6);
      expect(band.notches).toHaveLength(1);
      expect(band.notches[0].at.x).toBeGreaterThan(length * 0.4);
      expect(band.notches[0].at.x).toBeLessThan(length * 0.6);
    }
  });

  it("is not there on an off-the-shoulder dress, nor on a tee", () => {
    expect(draftPattern(dress("regular", "offShoulder")).pieces.some((piece) => piece.id === "armholeBand")).toBe(false);
    expect(draftPattern(DEFAULT_SPEC).pieces.some((piece) => piece.id === "armholeBand")).toBe(false);
  });
});
