import fc from "fast-check";
import { describe, expect, it } from "vitest";
import { isSimplePolygon } from "@/lib/dress/geometry/isSimplePolygon";
import { DEEL_DEMO_INPUT } from "@/lib/deel/deelDemoInput";
import { draftDeel } from "@/lib/deel/draftDeel";
import { sleeveWidth } from "@/lib/deel/sleeveWidth";
import { underarmDepth } from "@/lib/deel/underarmDepth";
import type { DeelInput } from "@/types/deel";

const withBust = (bust: number): DeelInput => ({ ...DEEL_DEMO_INPUT, measurements: { ...DEEL_DEMO_INPUT.measurements, bust } });

describe("deel source numbers (docs/drafting/deel.md)", () => {
  it("underarm depth equals the on-screen table at every listed bust (OYU 2:46)", () => {
    const table: [number, number][] = [[88, 217], [92, 222], [96, 227], [100, 232], [104, 240], [108, 248], [112, 256], [116, 264], [120, 272]];
    for (const [bust, depth] of table) expect(underarmDepth(bust)).toBeCloseTo(depth, 6);
  });

  it("sleeve width is 15 cm at bust 88 and grows 0.3 cm per 4 cm (OYU 2:53–3:33)", () => {
    expect(sleeveWidth(88)).toBeCloseTo(150, 6);
    expect(sleeveWidth(92)).toBeCloseTo(153, 6);
    expect(sleeveWidth(96)).toBeCloseTo(156, 6);
  });

  it("lays off the worked example exactly", () => {
    const { points } = draftDeel(DEEL_DEMO_INPUT);
    expect(points.A1.x).toBeCloseTo(92 * 2.5 + 50, 6); // bust ÷ 4 + 5 cm
    expect(points.B.y).toBeCloseTo(1200 + 30, 6); // length + 3 cm
    expect(points.A2.x).toBeCloseTo(760, 6);
    expect(points.C.y).toBeCloseTo(222, 6);
    expect(points.D.y).toBeCloseTo(153, 6);
    expect(points.C2.y - points.C.y).toBeCloseTo(55, 6);
    expect(Math.hypot(points.C1.x - points.C.x, points.C1.y - points.C.y)).toBeCloseTo(55, 6);
    expect(Math.hypot(points.C3.x - points.C.x, points.C3.y - points.C.y)).toBeCloseTo(20, 6);
    expect(points.Z.y).toBeCloseTo(360 / Math.PI - 20, 6); // neck ÷ π − 2 cm
    expect(points.Z1.x - points.Z.x).toBeCloseTo(110, 6);
  });

  it("the hem meets the side seam square (OYU 5:39–5:54)", () => {
    const { points } = draftDeel(DEEL_DEMO_INPUT);
    const side = { x: points.H.x - points.C2.x, y: points.H.y - points.C2.y };
    const hem = { x: points.H.x - points.B.x, y: points.H.y - points.B.y };
    expect(Math.abs(side.x * hem.x + side.y * hem.y) / (Math.hypot(side.x, side.y) * Math.hypot(hem.x, hem.y))).toBeLessThan(1e-9);
  });

  it("the энгэр curve passes 5 cm from its corner along the bisector (OYU 8:52–9:00)", () => {
    const { enger, points } = draftDeel(DEEL_DEMO_INPUT);
    const corner = { x: points.Z1.x, y: points.C2.y };
    const nearest = Math.min(...enger.map((p) => Math.hypot(p.x - corner.x, p.y - corner.y)));
    expect(nearest).toBeCloseTo(50, 0);
  });

  it("the fitted waist is 1 cm in at the waist line and unchanged at the hip (OYU 6:05–6:43)", () => {
    const loose = draftDeel(DEEL_DEMO_INPUT);
    const fitted = draftDeel({ ...DEEL_DEMO_INPUT, options: { ...DEEL_DEMO_INPUT.options, fittedWaist: true } });
    const widthAt = (outline: { x: number; y: number }[], y: number) => Math.max(...outline.filter((p) => Math.abs(p.y - y) < 0.5).map((p) => p.x));
    const looseWaist = loose.guides[3].to.x;
    const looseHip = loose.guides[4].to.x;
    expect(looseWaist - widthAt(fitted.outline, fitted.waistY)).toBeCloseTo(10, 6);
    expect(widthAt(fitted.outline, fitted.hipY)).toBeCloseTo(looseHip, 6);
  });
});

describe("deel draft invariants", () => {
  it("the worked example passes every check", () => {
    expect(draftDeel(DEEL_DEMO_INPUT).checks.filter((check) => !check.passed)).toEqual([]);
  });

  it("is deterministic", () => {
    expect(draftDeel(DEEL_DEMO_INPUT)).toEqual(draftDeel(DEEL_DEMO_INPUT));
  });

  it("gives a closed, simple, finite outline across sizes and options", () => {
    const input = fc.record({
      measurements: fc.record({
        length: fc.double({ min: 100, max: 150, noNaN: true }),
        sleeve: fc.double({ min: 70, max: 90, noNaN: true }),
        bust: fc.double({ min: 80, max: 124, noNaN: true }),
        hip: fc.double({ min: 84, max: 128, noNaN: true }),
        neck: fc.double({ min: 32, max: 42, noNaN: true }),
      }),
      options: fc.record({
        fittedWaist: fc.boolean(),
        napeToWaist: fc.double({ min: 38, max: 46, noNaN: true }),
        waistToHip: fc.double({ min: 18, max: 26, noNaN: true }),
        engerWidth: fc.double({ min: 11, max: 14.5, noNaN: true }),
      }),
    });
    fc.assert(
      fc.property(input, (entry) => {
        const draft = draftDeel(entry);
        expect(isSimplePolygon(draft.outline)).toBe(true);
        expect(draft.checks.find((check) => check.id === "sleeve_past_side")?.passed).toBe(true);
      }),
    );
  });

  it("refuses a sleeve that ends before the underarm", () => {
    const short = draftDeel({ ...DEEL_DEMO_INPUT, measurements: { ...DEEL_DEMO_INPUT.measurements, sleeve: 30 } });
    expect(short.checks.find((check) => check.id === "sleeve_past_side")?.passed).toBe(false);
  });

  it("warns outside the source table's busts", () => {
    expect(draftDeel(withBust(84)).checks.find((check) => check.id === "bust_in_table")?.passed).toBe(false);
    expect(draftDeel(withBust(120)).checks.find((check) => check.id === "bust_in_table")?.passed).toBe(true);
  });
});
