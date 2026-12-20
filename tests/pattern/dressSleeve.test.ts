import { describe, expect, it } from "vitest";
import { CAP_EASE, DEFAULT_SPEC } from "@/lib/constants";
import { designGarment } from "@/lib/garment/designGarment";
import { wearerOf } from "@/lib/garment/wearerOf";
import { buildMannequin } from "@/lib/mannequin/buildMannequin";
import { applyGarmentKind } from "@/lib/pattern/applyGarmentKind";
import { draftPattern } from "@/lib/pattern/draftPattern";
import { DRESS_SLEEVE_LENGTHS_CM } from "@/lib/pattern/dressSleeveLengths";
import type { DressSleeve, Fit, GarmentSpec } from "@/types/pattern";

const FORM = { kind: "form", gender: "female", display: "shoulders", pose: "relaxed" } as const;
/** Two sizes far apart (chest, waist, hip in cm). */
const SIZES = [{ chest: 84, waist: 66, hip: 90 }, { chest: 116, waist: 100, hip: 122 }];

function dress(dressSleeve: DressSleeve | undefined, fit: Fit = "regular", size = SIZES[0], extra: Partial<GarmentSpec["style"]> = {}): GarmentSpec {
  const spec = applyGarmentKind(DEFAULT_SPEC, "dress");
  return { ...spec, style: { ...spec.style, fit, dressSleeve, ...extra }, measurements: { ...spec.measurements, ...size } };
}

describe("sleeves on the studio dress (P2.1, D-57)", () => {
  it("fits the tee's sleeve cap to the dress armhole with the tee's cap ease, at both sizes and every fit", () => {
    for (const size of SIZES) for (const fit of ["slim", "regular", "oversized"] as Fit[]) for (const sleeve of ["short", "long"] as const) {
      const pattern = draftPattern(dress(sleeve, fit, size));
      expect(pattern.armholeLength).toBeGreaterThan(30);
      expect(Math.abs(pattern.sleeveCapLength - pattern.armholeLength - CAP_EASE[fit])).toBeLessThan(0.1);
    }
  });

  it("cuts a pair of sleeves as long as the choice, in place of the armhole bands", () => {
    for (const sleeve of ["short", "long"] as const) {
      const pieces = draftPattern(dress(sleeve)).pieces;
      const drafted = pieces.find(({ id }) => id === "sleeve")!;
      expect(drafted.cut).toBe("pair");
      expect(drafted.dimensions.find(({ kind }) => kind === "length")!.value).toBeCloseTo(DRESS_SLEEVE_LENGTHS_CM[sleeve], 6);
      expect(pieces.some(({ id }) => id === "armholeBand")).toBe(false);
    }
  });

  it("absent or none drafts today's sleeveless dress exactly; off-the-shoulder stays sleeveless", () => {
    const today = JSON.stringify(draftPattern(dress(undefined)));
    expect(JSON.stringify(draftPattern(dress("none")))).toBe(today);
    expect(draftPattern(dress(undefined)).sleeveCapLength).toBe(0);
    const offShoulder = draftPattern(dress("long", "regular", SIZES[0], { neckline: "offShoulder" }));
    expect(offShoulder.pieces.some(({ id }) => id === "sleeve")).toBe(false);
  });

  it("sets both sleeves into the armholes in 3D, as the tee's", () => {
    const spec = dress("long");
    const design = designGarment(spec, draftPattern(spec), buildMannequin(wearerOf(spec, FORM)));
    for (const side of ["Left", "Right"]) {
      expect(design.pieces.find(({ key }) => key === `sleeve${side}`)?.placement.round).toBe(`arm${side}`);
      const seams = design.seams.filter(({ b }) => b[0] === `sleeve${side}`).map(({ a, b }) => `${a.join(".")}~${b.join(".")}`);
      expect(seams).toContain(`front.armholeTop${side}~sleeve${side}.capFrontTop`);
      expect(seams).toContain(`back.armholeLow${side}~sleeve${side}.capBackLow`);
    }
    expect(design.pieces.some(({ key }) => key.startsWith("armholeBand"))).toBe(false);
  });
});
