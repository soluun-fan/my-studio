import fc from "fast-check";
import { describe, expect, it } from "vitest";
import { assembleDress } from "@/lib/dress/assemble/assembleDress";
import { measurementsCmToMm } from "@/lib/dress/measurements/measurementsCmToMm";
import type { ChartMeasurements } from "@/types/dress";
import type { DressDesign } from "@/types/dressPattern";
import { ALD_CHART_PROFILES_CM } from "./fixtures/aldChartProfiles";

const FITS: DressDesign["fit"][] = ["fitted", "semi_fitted", "relaxed"];
const SKIRTS: DressDesign["skirt"][] = ["straight", "half_circle", "full_circle", "gathered"];
const LENGTHS: DressDesign["length"][] = ["mini", "knee", "midi", "ankle", "floor"];
const CLOSURES: DressDesign["closure"][] = ["center_back_zip", "side_zip"];
const FABRICS: DressDesign["fabric"][] = ["light_woven", "medium_woven", "heavy_woven"];

const failedErrors = (design: DressDesign, profileCm: ChartMeasurements) => {
  const result = assembleDress(design, measurementsCmToMm(profileCm));
  if (result.status !== "ok") return [`unsupported: ${result.reasons.join(", ")}`];
  return result.checks
    .filter((check) => check.severity === "error" && !check.passed)
    .map((check) => `${check.check} ${check.subject} ${check.measured_mm ?? ""}`);
};

describe("dress assembly: every SPEC §8 error check passes across the module matrix", () => {
  it.each(Object.entries(ALD_CHART_PROFILES_CM))("chart %s × fits × skirts × closures", (_, profile) => {
    for (const fit of FITS)
      for (const skirt of SKIRTS)
        for (const closure of CLOSURES) {
          const design: DressDesign = { garment: "dress", fabric: "medium_woven", fit, sleeve: "sleeveless", skirt, length: "knee", closure };
          expect(failedErrors(design, profile), `${fit} ${skirt} ${closure}`).toEqual([]);
        }
  });

  it("random designs on sizes interpolated between chart sizes 8 and 24", () => {
    const small = ALD_CHART_PROFILES_CM.size8;
    const large = ALD_CHART_PROFILES_CM.size24;
    const keys = Object.keys(small) as (keyof ChartMeasurements)[];
    const design = fc.record({
      garment: fc.constant("dress" as const),
      fabric: fc.constantFrom(...FABRICS),
      fit: fc.constantFrom(...FITS),
      sleeve: fc.constant("sleeveless" as const),
      skirt: fc.constantFrom(...SKIRTS),
      length: fc.constantFrom(...LENGTHS),
      closure: fc.constantFrom(...CLOSURES),
    });
    fc.assert(
      fc.property(fc.double({ min: 0, max: 1, noNaN: true }), design, (share, chosen) => {
        const profile = Object.fromEntries(
          keys.map((key) => [key, small[key] + (large[key] - small[key]) * share]),
        ) as ChartMeasurements;
        expect(failedErrors(chosen, profile)).toEqual([]);
      }),
      { numRuns: 150 },
    );
  });
});

describe("dress assembly behaviour", () => {
  const profile = measurementsCmToMm(ALD_CHART_PROFILES_CM.size12);

  it("refuses a design it cannot draft instead of guessing", () => {
    const result = assembleDress({ fabric: "medium_woven", fit: "fitted", sleeve: "puff", skirt: "straight", length: "knee", closure: "center_back_zip" }, profile);
    expect(result).toEqual({ status: "unsupported", reasons: ["sleeve"] });
  });

  it("is deterministic", () => {
    const design = { fabric: "light_woven", fit: "fitted", sleeve: "sleeveless", skirt: "full_circle", length: "midi", closure: "side_zip" };
    expect(assembleDress(design, profile)).toEqual(assembleDress(design, profile));
  });

  it("cuts the back on the fold only when there is no CB zip", () => {
    const base = { fabric: "medium_woven", fit: "fitted", sleeve: "sleeveless", skirt: "straight", length: "knee" } as const;
    const zipped = assembleDress({ ...base, closure: "center_back_zip" }, profile);
    const sideZip = assembleDress({ ...base, closure: "side_zip" }, profile);
    if (zipped.status !== "ok" || sideZip.status !== "ok") throw new Error("expected patterns");
    expect(zipped.pattern.pieces.find((piece) => piece.id === "bodice_back")?.cutQty).toBe(2);
    expect(sideZip.pattern.pieces.find((piece) => piece.id === "bodice_back")?.cutOnFold).toBe(true);
  });
});
