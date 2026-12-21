import { describe, expect, it } from "vitest";
import { gateFailures } from "../../scripts/evals/gateFailures.mjs";

const baseline = { kindAccuracy: 0.9, fitAccuracy: 0.5, skirtAccuracy: null, lengthMaeMeasured: 6, sleeveMaeMeasured: 4, secondsMedian: 20 };

describe("the photo eval gate", () => {
  it("passes the baseline against itself", () => {
    expect(gateFailures(baseline, baseline)).toEqual([]);
  });

  it("allows a share to fall by exactly 3 points, not more", () => {
    expect(gateFailures(baseline, { ...baseline, kindAccuracy: 0.87 })).toEqual([]);
    expect(gateFailures(baseline, { ...baseline, kindAccuracy: 0.86 })).toEqual([expect.stringContaining("kindAccuracy")]);
  });

  it("allows an error to grow by exactly 3 cm, not more", () => {
    expect(gateFailures(baseline, { ...baseline, lengthMaeMeasured: 9 })).toEqual([]);
    expect(gateFailures(baseline, { ...baseline, sleeveMaeMeasured: 7.2 })).toEqual([expect.stringContaining("sleeveMaeMeasured")]);
  });

  it("never fails a field for getting better", () => {
    expect(gateFailures(baseline, { ...baseline, fitAccuracy: 0.9, lengthMaeMeasured: 1 })).toEqual([]);
  });

  it("fails a field the baseline scored but the run lost; skips one the baseline did not score", () => {
    expect(gateFailures(baseline, { ...baseline, fitAccuracy: null })).toEqual([expect.stringContaining("fitAccuracy")]);
    expect(gateFailures(baseline, { ...baseline, skirtAccuracy: 0 })).toEqual([]);
  });

  it("does not gate time", () => {
    expect(gateFailures(baseline, { ...baseline, secondsMedian: 200 })).toEqual([]);
  });
});
