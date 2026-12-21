import { describe, expect, it } from "vitest";
import { deelCuffPiece } from "@/lib/deel/deelCuffPiece";
import { DEEL_PATTERN_SETTINGS } from "@/lib/deel/deelPatternSettings";
import { draftDeelPattern } from "@/lib/pattern/draftDeelPattern";
import { readSpecParams } from "@/app/(main)/studio/_features/readSpecParams";
import { studioSpecHref } from "@/lib/pattern/studioSpecHref";
import type { Point } from "@/types/pattern";

const { allowances } = DEEL_PATTERN_SETTINGS;
const length = (points: Point[]) => points.slice(1).reduce((sum, p, i) => sum + Math.hypot(p.x - points[i].x, p.y - points[i].y), 0);

describe("the deel's цомбон cuff (DT11 p.99, D-66)", () => {
  for (const opening of [300, 400, 520]) {
    it(`fits a ${opening} mm sleeve end and has the book's marks`, () => {
      const { net, cut } = deelCuffPiece(opening, allowances);
      const right = net.findIndex((p, i) => i > 0 && p.y === 0); // the back corner closes the base
      expect(length(net.slice(0, right + 1))).toBeCloseTo(opening, 0);
      const ys = net.map(({ y }) => y), xs = net.map(({ x }) => x);
      expect(Math.min(...ys)).toBeCloseTo(-170, 0); // 4 cm rise + 13 cm peak (12–15)
      expect(Math.max(...xs) + Math.min(...xs)).toBeCloseTo(0, 0); // the outer corners stand 2 cm out on both sides
      const corner = net.find(({ y }) => y === -80)!; // 8 cm up at the sides
      expect(Math.abs(corner.x) - Math.abs(net[0].x)).toBeCloseTo(20, 0);
      expect(Math.min(...cut.map(({ y }) => y))).toBeLessThan(-175); // the allowance lies outside
      expect(Math.max(...cut.map(({ y }) => y))).toBeGreaterThan(5);
    });
  }

  it("is drafted on a deel only when chosen, and its link round-trips", () => {
    const params = new URLSearchParams("garment=deel&fit=regular&neckline=crew&length=120&sleeve=76&deelCuff=pointed");
    const spec = readSpecParams(Object.fromEntries(params));
    expect(spec?.style.deelCuff).toBe("pointed");
    const pieces = draftDeelPattern(spec!).pieces.map(({ id }) => id);
    expect(pieces).toContain("deelCuff");
    expect(draftDeelPattern({ ...spec!, style: { ...spec!.style, deelCuff: undefined } }).pieces.map(({ id }) => id)).not.toContain("deelCuff");
    expect(studioSpecHref(spec!)).toContain("deelCuff=pointed");
  });
});
