import { describe, expect, it } from "vitest";
import { assembleDress } from "@/lib/dress/assemble/assembleDress";
import { addCutLine } from "@/lib/dress/allowance/addCutLine";
import { dartMouthPeak } from "@/lib/dress/allowance/dartMouthPeak";
import { measurementsCmToMm } from "@/lib/dress/measurements/measurementsCmToMm";
import type { DressPiece } from "@/types/dressPattern";
import type { Point } from "@/types/pattern";
import { ALD_CHART_PROFILES_CM } from "./fixtures/aldChartProfiles";

const reflect = (p: Point, a: Point, b: Point): Point => {
  const d = { x: b.x - a.x, y: b.y - a.y }, len2 = d.x * d.x + d.y * d.y;
  const t = ((p.x - a.x) * d.x + (p.y - a.y) * d.y) / len2;
  return { x: 2 * (a.x + d.x * t) - p.x, y: 2 * (a.y + d.y * t) - p.y };
};
const offLine = (p: Point, a: Point, b: Point) => Math.abs((p.x - a.x) * (b.y - a.y) - (p.y - a.y) * (b.x - a.x)) / Math.hypot(b.x - a.x, b.y - a.y);

describe("the V across a dart's mouth (ALD p.32 trueing rule 4, D-48)", () => {
  it("folded over onto the pressed side, the V lies on the seam there: straight and sloped seams", () => {
    for (const [apex, pressedTo, other, seamAway] of [
      [{ x: 0, y: 100 }, { x: -10, y: 0 }, { x: 10, y: 0 }, { x: -200, y: 0 }],
      [{ x: 0, y: 120 }, { x: -12, y: 3 }, { x: 9, y: -2 }, { x: -200, y: 40 }],
      [{ x: 50, y: 10 }, { x: 0, y: 8 }, { x: 0, y: -8 }, { x: -5, y: 150 }],
    ] as Point[][]) {
      const peak = dartMouthPeak(apex, pressedTo, other, seamAway)!;
      expect(offLine(reflect(peak, apex, pressedTo), pressedTo, seamAway)).toBeLessThan(1e-9);
      const middle = { x: (pressedTo.x + other.x) / 2, y: (pressedTo.y + other.y) / 2 };
      expect(offLine(peak, apex, middle)).toBeLessThan(1e-9);
    }
    // Across a straight seam the V points out, away from the dart's point (on a seam sloping back toward it, it can dip in).
    expect(dartMouthPeak({ x: 0, y: 100 }, { x: -10, y: 0 }, { x: 10, y: 0 }, { x: -200, y: 0 })!.y).toBeLessThan(0);
  });

  it("through the cut line: the folded allowance of the V lands on the allowance of the seam it is pressed onto", () => {
    const piece = {
      id: "skirt_front", cutQty: 1, cutOnFold: true, darts: [], hemAllowance: 40, cutLine: [], grainline: { from: { x: 0, y: 50 }, to: { x: 0, y: 250 } },
      start: { x: -200, y: 0 },
      outline: [
        { kind: "line", to: { x: -10, y: 0 }, edge: "seam" },
        { kind: "line", to: { x: 0, y: 100 }, edge: "dart" },
        { kind: "line", to: { x: 10, y: 0 }, edge: "dart" },
        { kind: "line", to: { x: 200, y: 0 }, edge: "seam" },
        { kind: "line", to: { x: 200, y: 300 }, edge: "seam" },
        { kind: "line", to: { x: -200, y: 300 }, edge: "hem" },
        { kind: "line", to: { x: -200, y: 0 }, edge: "fold" },
      ],
    } as unknown as DressPiece;
    const cut = addCutLine(piece).cutLine.filter((p) => p.y < -1 && p.x > -12 && p.x < 1);
    expect(cut.length).toBe(2);
    for (const p of cut) expect(reflect(p, { x: 0, y: 100 }, { x: -10, y: 0 }).y).toBeCloseTo(-15, 9);
  });

  it("is used on the dress's own darts, and every design still passes its checks", () => {
    const design = { garment: "dress", fabric: "medium_woven", fit: "fitted", sleeve: "short", skirt: "straight", length: "knee", closure: "center_back_zip" };
    const result = assembleDress(design, measurementsCmToMm(ALD_CHART_PROFILES_CM.size12));
    if (result.status !== "ok") throw new Error(result.reasons.join(", "));
    expect(result.checks.filter((check) => check.severity === "error" && !check.passed)).toEqual([]);
    const withDarts = result.pattern.pieces.filter((piece) => piece.outline.some((segment) => segment.edge === "dart"));
    expect(withDarts.length).toBeGreaterThan(0);
    for (const piece of withDarts) {
      const straight = addCutLine({ ...piece, outline: piece.outline }).cutLine;
      expect(straight.length).toBeGreaterThan(piece.outline.filter((segment) => segment.edge !== "dart").length);
    }
  });
});
