import fc from "fast-check";
import { describe, expect, it } from "vitest";
import { isSimplePolygon } from "@/lib/dress/geometry/isSimplePolygon";
import { buildDeelPattern } from "@/lib/deel/buildDeelPattern";
import { DEEL_DEMO_INPUT } from "@/lib/deel/deelDemoInput";
import { DEEL_PATTERN_SETTINGS } from "@/lib/deel/deelPatternSettings";
import { deelPatternSheet } from "@/lib/deel/sheet/deelPatternSheet";
import { deelSheetText as en } from "@/lib/i18n/en/deelSheetText";
import { deelSheetText as mn } from "@/lib/i18n/mn/deelSheetText";
import type { DeelInput } from "@/types/deel";
import type { Point } from "@/types/pattern";

const inside = (point: Point, polygon: Point[]) => {
  let hit = false;
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    const [a, b] = [polygon[i], polygon[j]];
    if (a.y > point.y !== b.y > point.y && point.x < ((b.x - a.x) * (point.y - a.y)) / (b.y - a.y) + a.x) hit = !hit;
  }
  return hit;
};

const allowance = DEEL_PATTERN_SETTINGS.allowances;

describe("deel pattern pieces (allowances are our assumption, the draft is OYU's)", () => {
  const { pattern, draft } = buildDeelPattern(DEEL_DEMO_INPUT, "regular");
  const [body, collar] = pattern.pieces;

  it("adds the hem and sleeve-end allowances and none on the two folds", () => {
    const xs = body.cut.map((p) => p.x);
    const ys = body.cut.map((p) => p.y);
    expect(Math.min(...xs)).toBeCloseTo(0, 6); // centre fold
    expect(Math.min(...ys)).toBeCloseTo(0, 6); // shoulder fold
    expect(Math.max(...ys)).toBeCloseTo(draft.points.B.y + allowance.hem, 0);
    expect(Math.max(...xs)).toBeCloseTo(draft.points.A2.x + allowance.sleeveEnd, 0);
  });

  it("keeps the sewing line inside the cutting line, both simple polygons", () => {
    for (const piece of [body, collar]) {
      expect(isSimplePolygon(piece.cut)).toBe(true);
      const nudged = piece.net.map((p) => ({ x: p.x + 0.5, y: p.y + 0.5 }));
      const interior = nudged.filter((p) => inside(p, piece.net));
      for (const p of interior) expect(inside(p, piece.cut)).toBe(true);
    }
  });

  it("collar: back centre on the fold, allowance everywhere else", () => {
    expect(Math.min(...collar.cut.map((p) => p.x))).toBeCloseTo(0, 6);
    expect(Math.max(...collar.cut.map((p) => p.y))).toBeCloseTo(allowance.collar, 1);
  });

  it("fit: slim uses the source's fitted waist, loose drafts with extra bust ease", () => {
    expect(buildDeelPattern(DEEL_DEMO_INPUT, "slim").pattern.fittedWaist).toBe(true);
    const loose = buildDeelPattern(DEEL_DEMO_INPUT, "loose");
    expect(loose.pattern.draftedBust).toBe(DEEL_DEMO_INPUT.measurements.bust + DEEL_PATTERN_SETTINGS.looseBustEase);
    expect(loose.draft.points.A1.x - draft.points.A1.x).toBeCloseTo((DEEL_PATTERN_SETTINGS.looseBustEase * 10) / 4, 6);
  });

  it("cutting lines stay simple across the allowed measurements", () => {
    const entry = fc.record({ bust: fc.integer({ min: 80, max: 130 }), extra: fc.integer({ min: 6, max: 20 }), length: fc.integer({ min: 100, max: 150 }) });
    fc.assert(
      fc.property(entry, ({ bust, extra, length }) => {
        const input: DeelInput = { ...DEEL_DEMO_INPUT, measurements: { ...DEEL_DEMO_INPUT.measurements, bust, hip: bust + extra, length } };
        const built = buildDeelPattern(input, "regular").pattern;
        return built.pieces.every((piece) => isSimplePolygon(piece.cut));
      }),
      { numRuns: 60 },
    );
  });
});

describe("deel pattern sheet (true size SVG)", () => {
  const { pattern } = buildDeelPattern(DEEL_DEMO_INPUT, "regular");
  const sheet = deelPatternSheet({ pattern, input: DEEL_DEMO_INPUT, fit: "regular", text: mn });

  it("is sized in millimetres with a 1 mm user unit", () => {
    expect(sheet.svg).toContain(`width="${sheet.width}mm"`);
    expect(sheet.svg).toContain(`viewBox="0 0 ${sheet.width} ${sheet.height}"`);
    expect(sheet.width).toBeGreaterThan(pattern.dimensions[2].value);
    expect(sheet.height).toBeGreaterThan(pattern.dimensions[0].value);
  });

  it("carries the calibration square, both piece names, folds, grain and the measurements used", () => {
    expect(sheet.svg).toContain(`width="${DEEL_PATTERN_SETTINGS.calibrationMm}" height="${DEEL_PATTERN_SETTINGS.calibrationMm}"`);
    for (const label of [mn.pieceNames.body, mn.pieceNames.collar, mn.fold, mn.grain, mn.calibration]) expect(sheet.svg).toContain(label);
    expect(sheet.svg).toContain("120.0 см"); // centre A–B = length, no addition (docs/drafting/deel.md §2 step 1)
  });

  it("is deterministic and escapes text", () => {
    const again = deelPatternSheet({ pattern, input: DEEL_DEMO_INPUT, fit: "regular", text: mn });
    expect(again.svg).toBe(sheet.svg);
    const english = deelPatternSheet({ pattern, input: DEEL_DEMO_INPUT, fit: "regular", text: { ...en, title: "A & B <deel>" } });
    expect(english.svg).toContain("A &amp; B &lt;deel&gt;");
  });
});
