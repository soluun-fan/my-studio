import fc from "fast-check";
import { describe, expect, it } from "vitest";
import { DEEL_DEMO_INPUT } from "@/lib/deel/deelDemoInput";
import { DEEL_PATTERN_SETTINGS } from "@/lib/deel/deelPatternSettings";
import { buildDeelPattern } from "@/lib/deel/buildDeelPattern";
import { deelGarmentPieces } from "@/lib/deel/deelGarmentPieces";
import { draftDeel } from "@/lib/deel/draftDeel";
import { polylineLength } from "@/lib/pattern/polylineLength";
import type { DeelInput } from "@/types/deel";
import type { Point } from "@/types/pattern";

const withNeck = (neck: number): DeelInput => ({ ...DEEL_DEMO_INPUT, measurements: { ...DEEL_DEMO_INPUT.measurements, neck } });
const nearest = (points: Point[], to: Point) => Math.min(...points.map((p) => Math.hypot(p.x - to.x, p.y - to.y)));

describe("stand collar and neckline, drafted to sew together (DT9 p.25, p.30–31; DT11 p.97)", () => {
  const draft = draftDeel(DEEL_DEMO_INPUT);
  const { collar, neckSeam } = draft;
  const seamHalf = polylineLength(neckSeam.back) + polylineLength(neckSeam.front);

  it("sews the neckline 1 cm in from the template's cut line, its ends on the folds", () => {
    for (const p of [...neckSeam.back, ...neckSeam.front]) expect(nearest([...draft.backNeck, ...draft.frontNeck], p)).toBeGreaterThan(9);
    expect(neckSeam.back[0].x).toBe(0);
    expect(neckSeam.back.at(-1)!.y).toBe(0);
    expect(neckSeam.front[0].y).toBe(0);
    expect(neckSeam.front.at(-1)!.x).toBe(0);
  });

  it("makes the collar's base exactly as long as the neckline's sewing line, and close to the books' neck ÷ 2", () => {
    expect(polylineLength(collar.base)).toBeCloseTo(seamHalf, 1);
    fc.assert(
      fc.property(fc.double({ min: 30, max: 46, noNaN: true }), (neck) => {
        const drafted = draftDeel(withNeck(neck));
        const base = polylineLength(drafted.collar.base);
        expect(base).toBeCloseTo(polylineLength(drafted.neckSeam.back) + polylineLength(drafted.neckSeam.front), 1);
        expect(Math.abs(base - drafted.collar.textbookLength)).toBeLessThan(15);
      }),
    );
  });

  it("is neck ÷ 10 + 1 cm high at the back; the base rises 1 cm to the front without a corner at the middle", () => {
    const { base, outline, front } = collar;
    expect(Math.min(...outline.map((p) => p.y))).toBeCloseTo(-46, 6);
    expect(base.at(-1)!.y).toBeCloseTo(-10, 6);
    expect(base[1]).toEqual({ x: base.at(-1)!.x / 2, y: 0 });
    const [middle, next] = [base[1], base[2]];
    expect(Math.abs(next.y - middle.y) / (next.x - middle.x)).toBeLessThan(0.05);
    expect(front.at(-1)).toEqual({ x: base.at(-1)!.x - 15, y: -46 });
  });

  it("puts the shoulder notch the back neck's length along the base", () => {
    const toNotch = polylineLength([...collar.base.filter((p) => p.x < collar.shoulderNotch.x), collar.shoulderNotch]);
    expect(toNotch).toBeCloseTo(polylineLength(neckSeam.back), 1);
  });

  it("cuts the collar on a fold along the grain, notched, with an interfacing and an inner collar", () => {
    const [, piece] = buildDeelPattern(DEEL_DEMO_INPUT, "regular").pattern.pieces;
    expect(piece.grain[0].x).toBeCloseTo(piece.grain[1].x, 6);
    expect(piece.lines.map((line) => line.label)).toEqual(["shoulderNotch"]);
    const pieces = deelGarmentPieces(draft, { hemFlare: null, cuffBand: false, collar: true }, DEEL_PATTERN_SETTINGS.allowances);
    const outer = pieces.find((each) => each.id === "collar")!;
    expect(outer.count).toBe(2);
    expect(outer.notches).toEqual([{ x: -collar.shoulderNotch.x, y: collar.shoulderNotch.y }, { x: 0, y: 0 }, collar.shoulderNotch]);
    expect(pieces.find((each) => each.id === "collarInterfacing")!.count).toBe(1);
  });
});
