import { describe, expect, it } from "vitest";
import { draftCloseBodice } from "@/lib/dress/blocks/closeBodice/draftCloseBodice";
import { distance } from "@/lib/dress/geometry/distance";
import { measurementsCmToMm } from "@/lib/dress/measurements/measurementsCmToMm";
import { DRESS_DEMO_PROFILE_CM } from "@/lib/dress/measurements/dressDemoProfile";
import { waistShapingAmounts } from "@/lib/dress/modules/bodice/waistShapingAmounts";

// docs/drafting/bodice-block.md §5: golden values for ALD_12_HS, ±0.5 mm on straight steps.
const TOLERANCE_MM = 0.5;
const block = draftCloseBodice(measurementsCmToMm(DRESS_DEMO_PROFILE_CM));
const p = block.points;
const between = (a: string, b: string) => distance(p[a], p[b]);

describe("ALD close fitting bodice block, size 12 high-street (ALD p.16)", () => {
  it.each([
    ["2", "3", 490],
    ["0", "9", 72],
    ["1", "10", 35],
    ["9", "11", 132.5],
    ["2", "14", 177],
    ["4", "20", 67],
    ["4", "21", 72],
    ["3", "22", 197],
    ["20", "27", 70], // bust dart opening
    ["3", "4", 230], // up = 0→2 (no size-step extra at size 12)
    ["1", "5", 410],
    ["5", "7", 206],
  ])("%s→%s = %d mm", (from, to, expected) => {
    expect(Math.abs(between(from, to) - expected)).toBeLessThanOrEqual(TOLERANCE_MM);
  });

  it("front shoulder 27→30 equals the shoulder measurement", () => {
    expect(between("27", "30")).toBeCloseTo(122.5, 3);
  });

  it("back shoulder dart is 10 mm wide with 50 mm legs", () => {
    const dart = block.pieces[0].darts[0];
    expect(distance(dart.legA, dart.legB)).toBeCloseTo(10, 3);
    expect(distance(dart.apex, dart.legA)).toBeCloseTo(50, 3);
  });

  it("is deterministic", () => {
    expect(draftCloseBodice(measurementsCmToMm(DRESS_DEMO_PROFILE_CM))).toEqual(block);
  });

  it("total classic waist shaping (half) = 120 mm, split 35 / 15 / 25 / 45 (ALD p.29)", () => {
    const shaping = waistShapingAmounts("fitted", false, p["6"].x - p["5"].x, 680);
    expect(shaping.backDart).toBeCloseTo(35, 6);
    expect(shaping.backSide).toBeCloseTo(15, 6);
    expect(shaping.frontSide).toBeCloseTo(25, 6);
    expect(shaping.frontDart).toBeCloseTo(45, 6);
  });

  it("sleeveless waist shaping (half) = 90 mm, split 25 / 10 / 20 / 35 (ALD p.28)", () => {
    const shaping = waistShapingAmounts("fitted", true, p["6"].x - p["5"].x, 680);
    expect([shaping.backDart, shaping.backSide, shaping.frontSide, shaping.frontDart].map(Math.round)).toEqual([25, 10, 20, 35]);
  });
});
