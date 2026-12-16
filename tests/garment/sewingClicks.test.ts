import { describe, expect, it } from "vitest";
import { polylineLength } from "@/lib/pattern/polylineLength";
import { nearestOnOutline } from "@/lib/sewing/nearestOnOutline";
import { seamSideOfClicks } from "@/lib/sewing/seamSideOfClicks";
import { spanPoints } from "@/lib/sewing/spanPoints";
import type { OutlineSegment } from "@/types/pattern";

/** A 30 × 40 cm rectangle: s0 top (left to right), s1 right (down), s2 bottom (right to left), s3 left (up). */
const START = { x: 0, y: 0 };
const OUTLINE: OutlineSegment[] = [{ kind: "line", to: { x: 30, y: 0 } }, { kind: "line", to: { x: 30, y: 40 } }, { kind: "line", to: { x: 0, y: 40 } }, { kind: "line", to: { x: 0, y: 0 } }];
const length = (side: Parameters<typeof spanPoints>[2]) => polylineLength(spanPoints(START, OUTLINE, side));

describe("2D sewing clicks (C1)", () => {
  it("finds the place on the outline nearest a click, by length, snapping to corners", () => {
    expect(nearestOnOutline(START, OUTLINE, { x: 31, y: 10 })).toEqual({ segment: 1, at: 0.25 });
    expect(nearestOnOutline(START, OUTLINE, { x: 29.5, y: 0.5 }, [1])).toEqual({ segment: 1, at: 0 });
  });

  it("a span runs forwards or backwards, round the closing corner too", () => {
    expect(length({ from: { segment: 1, at: 0.25 }, to: { segment: 1, at: 0.75 } })).toBeCloseTo(20, 6);
    expect(length({ from: { segment: 3, at: 0.5 }, to: { segment: 0, at: 0.5 } })).toBeCloseTo(35, 6);
    const back = spanPoints(START, OUTLINE, { from: { segment: 1, at: 1 }, to: { segment: 1, at: 0 }, isBackwards: true });
    expect(back[0]).toEqual({ x: 30, y: 40 });
    expect(back.at(-1)).toEqual({ x: 30, y: 0 });
  });

  it("segment sewing takes the whole edge from the end nearer the click", () => {
    expect(seamSideOfClicks("free-1", { start: START, outline: OUTLINE }, { segment: 1, at: 0.2 })).toEqual({ piece: "free-1", from: { segment: 1, at: 0 }, to: { segment: 1, at: 1 } });
    expect(seamSideOfClicks("free-1", { start: START, outline: OUTLINE }, { segment: 1, at: 0.9 })).toMatchObject({ from: { segment: 1, at: 1 }, to: { segment: 1, at: 0 }, isBackwards: true });
  });

  it("free sewing goes the shorter way between its two clicks", () => {
    const side = seamSideOfClicks("free-1", { start: START, outline: OUTLINE }, { segment: 0, at: 0.5 }, { segment: 3, at: 0.5 });
    expect(side.isBackwards).toBe(true);
    expect(length(side)).toBeCloseTo(35, 6);
  });
});
