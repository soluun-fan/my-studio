import { describe, expect, it } from "vitest";
import { DEFAULT_SPEC } from "@/lib/constants";
import { draftPattern } from "@/lib/pattern/draftPattern";
import { polylineLength } from "@/lib/pattern/polylineLength";
import { splitAtNotch } from "@/app/(main)/studio/_features/splitAtNotch";
import { teeEdgeCurves } from "@/app/(main)/studio/_features/teeEdgeCurves";

const pattern = draftPattern(DEFAULT_SPEC);
const [front, back, sleeve] = (["front", "back", "sleeve"] as const).map((id) => pattern.pieces.find((piece) => piece.id === id)!);
const curves = teeEdgeCurves(front, back, sleeve);
const length = (name: string) => polylineLength(curves[name]);

describe("sleeve set in by its notches", () => {
  it("sews the underarm (below the notches) without ease, so the cap ease stays in the upper cap", () => {
    for (const side of [1, -1]) {
      expect(Math.abs(length(`front.armholeLow${side}`) - length("sleeve.capFrontLow"))).toBeLessThan(0.3);
      expect(Math.abs(length(`back.armholeLow${side}`) - length("sleeve.capBackLow"))).toBeLessThan(0.3);
    }
    const ease = (part: string) => length(`sleeve.capFront${part}`) + length(`sleeve.capBack${part}`) - length(`front.armhole${part}1`) - length(`back.armhole${part}1`);
    expect(ease("Top")).toBeGreaterThan(ease("Low"));
  });

  it("keeps a curve whole when no notch lies on it", () => {
    const line = [{ x: 0, y: 0 }, { x: 10, y: 0 }];
    expect(splitAtNotch(line, [{ at: { x: 5, y: 3 }, angle: 0, count: 1 }])).toHaveLength(1);
    expect(splitAtNotch(line, [{ at: { x: 4, y: 0.1 }, angle: 0, count: 1 }]).map(polylineLength)).toEqual([4, 6]);
  });
});
