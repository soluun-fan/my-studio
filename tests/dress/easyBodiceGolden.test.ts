import { describe, expect, it } from "vitest";
import { draftEasyBodice } from "@/lib/dress/blocks/easyBodice/draftEasyBodice";
import { distance } from "@/lib/dress/geometry/distance";
import { measurementsCmToMm } from "@/lib/dress/measurements/measurementsCmToMm";
import { DRESS_DEMO_PROFILE_CM } from "@/lib/dress/measurements/dressDemoProfile";

// docs/drafting/bodice-block.md §2 formulas worked for ALD_12_HS (the book gives no golden list for p.18).
const TOLERANCE_MM = 0.5;
const block = draftEasyBodice(measurementsCmToMm(DRESS_DEMO_PROFILE_CM));
const between = (a: string, b: string) => distance(block.points[a], block.points[b]);

describe("ALD easy fitting bodice block, size 12 high-street (ALD p.18)", () => {
  it.each([
    ["1", "2", 235], // armscyeDepth + 2.5
    ["2", "3", 510], // bust/2 + 7
    ["1", "10", 32], // armscyeDepth/5 − 1
    ["9", "11", 132.5], // shoulder + 1
    ["2", "12", 182], // backWidth/2 + 1
    ["4", "15", 67],
    ["4", "16", 72],
    ["15", "17", 35], // dart/2
    ["3", "18", 189.5], // chest/2 + 1 + (15→17)/2
    ["3", "20", 94.75], // (3→18)/2
    ["18", "19", 69], // (3→16)/2 − 2
    ["17", "23", 127.5], // shoulder + 0.5
  ])("%s→%s = %d mm", (from, to, expected) => {
    expect(Math.abs(between(from, to) - expected)).toBeLessThanOrEqual(TOLERANCE_MM);
  });

  it("has no back shoulder dart and equal bust dart legs", () => {
    const [back, front] = block.pieces;
    expect(back.darts).toEqual([]);
    const dart = front.darts[0];
    expect(distance(dart.apex, dart.legA)).toBeCloseTo(distance(dart.apex, dart.legB), 6);
  });
});
