import fc from "fast-check";
import { describe, expect, it } from "vitest";
import { isSimplePolygon } from "@/lib/dress/geometry/isSimplePolygon";
import { DEEL_DEMO_INPUT } from "@/lib/deel/deelDemoInput";
import { deelInputSchema } from "@/lib/deel/deelInputSchema";
import { draftDeel } from "@/lib/deel/draftDeel";
import type { DeelInput } from "@/types/deel";
import type { Point } from "@/types/pattern";

const distance = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y);
const nearestTo = (points: Point[], target: Point) => Math.min(...points.map((point) => distance(point, target)));

describe("deel base block, textbook numbers (DT9 p.25 Fig. 2.2, DT11 p.97 Fig. 2.1.1)", () => {
  const draft = draftDeel(DEEL_DEMO_INPUT);
  const { points } = draft;

  it("lays off the block from bust, length, sleeve and wrist", () => {
    expect(points.A1.x).toBeCloseTo(920 / 4 + 50, 6); // bust ÷ 4 + 5 cm (3–6)
    expect(points.B.y).toBeCloseTo(1200, 6); // length, no addition
    expect(points.A2.x).toBeCloseTo(760, 6); // sleeve from the nape
    expect(points.C.y).toBeCloseTo(160 + 40 + 50, 6); // wrist + С3 + 5 cm (owner's chart, С3 = 4 cm)
    expect(points.D.y).toBeCloseTo(160 + 40, 6); // sleeve end = wrist + С3
    const { C, D } = draftDeel({ ...DEEL_DEMO_INPUT, options: { ...DEEL_DEMO_INPUT.options, sleeveEase: 0 } }).points;
    expect([C.y, D.y]).toEqual([160 + 50, 160]); // DT9 p.25: wrist + 5 cm, sleeve end = wrist
  });

  it("draws the underarm 7 cm along the sleeve, 6 cm down the side, 2 cm deep", () => {
    expect(distance(points.C, points.C1)).toBeCloseTo(70, 6);
    expect(points.C2.y - points.C.y).toBeCloseTo(60, 6);
    expect(points.C2.x).toBeCloseTo(points.C.x, 6);
    expect(distance(points.C, points.C3)).toBeCloseTo(20, 6);
  });

  it("puts the hem flare out from the side line and raises the side 1.5 cm, the hem straight to the middle of its width", () => {
    expect(points.H.x).toBeCloseTo(points.A1.x + 70, 6);
    expect(points.H.y).toBeCloseTo(points.B.y - 15, 6);
    const straight = draft.outline.filter((point) => point.y === points.B.y);
    expect(Math.max(...straight.map((point) => point.x))).toBeCloseTo(points.H.x / 2, 6);
  });

  it("cuts the neck with the template: radius neck ÷ 8, the front 1 cm deeper than the back", () => {
    expect(Math.min(...draft.backNeck.map((point) => point.y))).toBeCloseTo(-45, 6);
    expect(draft.backNeck.at(-1)!.x).toBeCloseTo(45, 6);
    expect(draft.frontNeck[0].x).toBeCloseTo(45, 6);
    expect(draft.frontNeck.at(-1)!.y).toBeCloseTo(55, 6);
    for (const point of draft.backNeck) expect(Math.hypot(point.x, point.y)).toBeCloseTo(45, 6);
  });

  it("starts the энгэр at neck ÷ 4 + 1 cm and makes it neck ÷ 4 + 2 cm wide", () => {
    expect(points.Z).toEqual({ x: 0, y: 360 / 4 + 10 });
    expect(points.Z1.x - points.Z.x).toBeCloseTo(360 / 4 + 20, 6);
    expect(points.Z1.y).toBeCloseTo(points.Z.y, 6);
    expect(draft.enger[1]).toEqual(points.Z1);
    expect(distance(draft.enger.at(-1)!, points.C2)).toBeLessThan(1e-9);
  });

  it("passes the энгэр curve 4.5, 7 and 5 cm off its chord at the quarter points", () => {
    const { Z1, C2 } = points;
    const span = distance(Z1, C2);
    const along = { x: (C2.x - Z1.x) / span, y: (C2.y - Z1.y) / span };
    [45, 70, 50].forEach((offset, k) => {
      const onChord = { x: Z1.x + (along.x * span * (k + 1)) / 4, y: Z1.y + (along.y * span * (k + 1)) / 4 };
      const mark = { x: onChord.x - along.y * offset, y: onChord.y + along.x * offset };
      expect(nearestTo(draft.enger, mark)).toBeLessThan(1e-9);
    });
  });

  it("leaves З1 square to З–З1 and meets C2 square to the side line", () => {
    const [, z1, next] = draft.enger;
    const [before, c2] = draft.enger.slice(-2);
    expect(Math.abs(next.x - z1.x)).toBeLessThan(Math.abs(next.y - z1.y) * 0.25);
    expect(Math.abs(c2.y - before.y)).toBeLessThan(Math.abs(c2.x - before.x) * 0.25);
  });

  it("makes the collar neck ÷ 2 long and neck ÷ 10 + 1 cm high, rising 1 cm from the middle to the front", () => {
    const { outline, base, front } = draft.collar;
    expect(Math.max(...outline.map((point) => point.x))).toBeCloseTo(180, 6);
    expect(Math.min(...outline.map((point) => point.y))).toBeCloseTo(-46, 6);
    expect(base).toEqual([{ x: 0, y: 0 }, { x: 90, y: 0 }, { x: 180, y: -10 }]);
    expect(front.at(-1)).toEqual({ x: 165, y: -46 });
  });

  it("the fitted waist is 1 cm in at the waist line and unchanged at the hip (option, not in the textbooks)", () => {
    const fitted = draftDeel({ ...DEEL_DEMO_INPUT, options: { ...DEEL_DEMO_INPUT.options, fittedWaist: true } });
    const widthAt = (outline: Point[], y: number) => Math.max(...outline.filter((p) => Math.abs(p.y - y) < 0.5 && p.y < points.H.y).map((p) => p.x));
    const looseWaist = draft.guides[4].to.x;
    const looseHip = draft.guides[5].to.x;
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

  it("gives a closed, simple outline and a fitting энгэр across sizes and options", () => {
    const measurements = fc.double({ min: 80, max: 124, noNaN: true }).chain((bust) =>
      fc.record({
        length: fc.double({ min: 100, max: 150, noNaN: true }),
        sleeve: fc.double({ min: 70, max: 90, noNaN: true }),
        bust: fc.constant(bust),
        hip: fc.double({ min: 84, max: 128, noNaN: true }),
        neck: fc.double({ min: 32, max: 42, noNaN: true }),
        wrist: fc.double({ min: bust / 8 + 4.5, max: bust / 8 + 8, noNaN: true }),
      }),
    );
    const input = fc.record({
      measurements,
      options: fc.record({
        fittedWaist: fc.boolean(),
        bodyEase: fc.double({ min: 3, max: 6, noNaN: true }),
        hemFlare: fc.double({ min: 6, max: 12, noNaN: true }),
        sleeveEase: fc.double({ min: 0, max: 5, noNaN: true }),
        napeToWaist: fc.double({ min: 38, max: 46, noNaN: true }),
        waistToHip: fc.double({ min: 18, max: 26, noNaN: true }),
      }),
    });
    fc.assert(
      fc.property(input, (entry: DeelInput) => {
        const draft = draftDeel(entry);
        expect(isSimplePolygon(draft.outline)).toBe(true);
        expect(draft.checks.find((check) => check.id === "sleeve_past_side")?.passed).toBe(true);
        expect(draft.checks.find((check) => check.id === "enger_room")?.passed).toBe(true);
      }),
    );
  });

  it("warns when the энгэр cannot meet the underarm level (a wrist small for the bust)", () => {
    const flat = draftDeel({ measurements: { ...DEEL_DEMO_INPUT.measurements, bust: 140, wrist: 12 }, options: { ...DEEL_DEMO_INPUT.options, sleeveEase: 0 } });
    expect(flat.checks.find((check) => check.id === "enger_room")?.passed).toBe(false);
  });

  it("refuses a sleeve that ends before the underarm", () => {
    const short = draftDeel({ ...DEEL_DEMO_INPUT, measurements: { ...DEEL_DEMO_INPUT.measurements, sleeve: 30 } });
    expect(short.checks.find((check) => check.id === "sleeve_past_side")?.passed).toBe(false);
  });

  it("reads entries saved before the wrist, ease and flare existed", () => {
    const { length, sleeve, bust, hip, neck } = DEEL_DEMO_INPUT.measurements;
    const measurements = { length, sleeve, bust, hip, neck };
    const parsed = deelInputSchema.parse({ measurements, options: { fittedWaist: false, napeToWaist: 42, waistToHip: 23, engerWidth: 11 } });
    expect(parsed).toEqual(DEEL_DEMO_INPUT);
  });
});
