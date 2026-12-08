import { describe, expect, it } from "vitest";
import { sizeGroup } from "@/lib/dress/measurements/sizeGroup";
import { sizeStepExtra } from "@/lib/dress/measurements/sizeStepExtra";

describe("sizeGroup (measurements.md §4)", () => {
  it.each([
    [800, "s6_8"],
    [820, "s10_14"],
    [880, "s10_14"],
    [940, "s16_20"],
    [1069, "s16_20"],
    [1070, "s22_26"],
  ])("bust %d mm → %s", (bust, group) => {
    expect(sizeGroup(bust)).toBe(group);
  });
});

describe("sizeStepExtra (ALD p.16, measurements.md §4)", () => {
  it.each([
    [880, 0],
    [920, 0],
    [960, 5], // size 16: one step
    [1040, 15], // size 20: three steps
    [1160, 25], // size 24: three steps of 4 cm, then two of 6 cm
  ])("bust %d mm → +%d mm", (bust, extra) => {
    expect(sizeStepExtra(bust)).toBeCloseTo(extra, 6);
  });
});
