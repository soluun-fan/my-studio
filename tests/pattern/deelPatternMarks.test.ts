import { describe, expect, it } from "vitest";
import { deelInputOf } from "@/lib/deel/deelInputOf";
import { deelSpecOf } from "@/lib/deel/deelSpecOf";
import { DEEL_DEMO_INPUT } from "@/lib/deel/deelDemoInput";
import { draftDeel } from "@/lib/deel/draftDeel";
import { patternDxf } from "@/lib/dxf/patternDxf";
import { draftDeelPattern } from "@/lib/pattern/draftDeelPattern";

describe("the deel's body piece carries the block's энгэр and back neck (DT9 p.25, DT11 p.97)", () => {
  for (const bust of [88, 96, 104]) {
    const spec = deelSpecOf({ ...DEEL_DEMO_INPUT, measurements: { ...DEEL_DEMO_INPUT.measurements, bust, length: 140 } }, 76);
    const draft = draftDeel(deelInputOf(spec));
    const body = draftDeelPattern(spec).pieces.find(({ id }) => id === "deelBody")!;
    const mark = (label: string) => body.marks!.find((m) => m.label === label)!.points;

    it(`bust ${bust}: the энгэр runs from З on the centre line to C2 on the side line`, () => {
      const enger = mark("enger");
      expect(enger[0].x).toBeCloseTo(0, 6);
      expect(enger[0].y).toBeCloseTo(draft.points.Z.y / 10, 6);
      expect(enger.at(-1)!.x).toBeCloseTo(draft.points.C2.x / 10, 6);
      expect(enger.at(-1)!.y).toBeCloseTo(draft.points.C2.y / 10, 6);
    });

    it(`bust ${bust}: the back neck is the template's circle, 1 cm shallower at the centre than the front`, () => {
      const backNeck = mark("backNeck"), radius = (spec.deel ?? DEEL_DEMO_INPUT).measurements.neck / 8;
      const centre = backNeck.reduce((deepest, p) => (p.y > deepest.y ? p : deepest));
      expect(centre.x).toBeCloseTo(0, 6);
      expect(centre.y).toBeCloseTo(radius, 6);
      expect(Math.max(...draft.frontNeck.map(({ y }) => y)) / 10 - centre.y).toBeCloseTo(1, 6);
    });
  }

  it("goes into the DXF as internal lines (layer 8)", () => {
    const dxf = patternDxf(draftDeelPattern(deelSpecOf(DEEL_DEMO_INPUT, 76)), "deel");
    // The body's энгэр and back neck, and the collar's knot join (D-97).
    expect(dxf.match(/POLYLINE\n8\n8\n/g)).toHaveLength(3);
  });
});
