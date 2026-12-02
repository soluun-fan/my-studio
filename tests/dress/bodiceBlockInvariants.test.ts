import fc from "fast-check";
import { describe, expect, it } from "vitest";
import { draftBodiceBlock } from "@/lib/dress/blocks/draftBodiceBlock";
import { measurementsCmToMm } from "@/lib/dress/measurements/measurementsCmToMm";
import { validateBlock } from "@/lib/dress/validate/validateBlock";
import type { BodiceBlockInput, DressFit } from "@/types/dress";
import { ALD_STANDARD_CHART_CM } from "./fixtures/aldStandardChart";

const FITS: DressFit[] = ["fitted", "semi_fitted", "relaxed"];

const failedChecks = (fit: DressFit, measurementsCm: BodiceBlockInput) =>
  validateBlock(draftBodiceBlock(fit, measurementsCmToMm(measurementsCm))).filter((result) => !result.passed);

describe.each(FITS)("bodice block for fit %s passes the SPEC §8 block checks", (fit) => {
  it.each(Object.entries(ALD_STANDARD_CHART_CM))("chart %s: closed outlines and equal dart legs", (_, size) => {
    expect(failedChecks(fit, size)).toEqual([]);
  });

  it("every size between chart sizes 8 and 24 (interpolated)", () => {
    const small = ALD_STANDARD_CHART_CM.size8;
    const large = ALD_STANDARD_CHART_CM.size24;
    const keys = Object.keys(small) as (keyof BodiceBlockInput)[];

    fc.assert(
      fc.property(fc.double({ min: 0, max: 1, noNaN: true }), (share) => {
        const size = Object.fromEntries(
          keys.map((key) => [key, small[key] + (large[key] - small[key]) * share]),
        ) as BodiceBlockInput;
        expect(failedChecks(fit, size)).toEqual([]);
      }),
      { numRuns: 200 },
    );
  });

  it("reports a broken block instead of hiding it", () => {
    // A shoulder too short to reach the slope guide cannot be drafted: the outline must fail, not be patched.
    const impossible = { ...ALD_STANDARD_CHART_CM.size12, shoulder: 0.1 };
    expect(failedChecks(fit, impossible).map((result) => result.check)).toContain("closed_outline");
  });
});
