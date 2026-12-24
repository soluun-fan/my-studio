import { describe, expect, it } from "vitest";
import { DEFAULT_SPEC } from "@/lib/constants";
import { applyGarmentKind } from "@/lib/pattern/applyGarmentKind";
import { calcJacketBlock } from "@/lib/pattern/calcJacketBlock";
import { chartShoulderWidth } from "@/lib/pattern/chartShoulderWidth";
import { draftPattern } from "@/lib/pattern/draftPattern";
import { measurementOf } from "@/lib/pattern/measurementOf";
import type { GarmentSpec } from "@/types/pattern";

// The хантааз's shoulder width (D-106).
const vest = applyGarmentKind(DEFAULT_SPEC, "vest");
const withShoulder = (spec: GarmentSpec, shoulder: number): GarmentSpec => ({ ...spec, measurements: { ...spec.measurements, shoulder } });

describe("shoulder width", () => {
  it("reads the chart's 39.3 cm at size 12 and grows with the bust", () => {
    expect(chartShoulderWidth(88)).toBeCloseTo(39.3, 1);
    expect(chartShoulderWidth(100)).toBeGreaterThan(chartShoulderWidth(88));
  });

  it("leaves the block exactly as before when no shoulder is measured", () => {
    expect(vest.measurements.shoulder).toBeUndefined();
    const block = calcJacketBlock(vest);
    expect(block.p15.x).toBe(calcJacketBlock({ ...vest, measurements: { ...vest.measurements, shoulder: undefined } }).p15.x);
  });

  it("draws the book's block for a chart-sized shoulder and moves the shoulder point by half the difference", () => {
    const chart = chartShoulderWidth(vest.measurements.chest), book = calcJacketBlock(vest).p15.x;
    expect(calcJacketBlock(withShoulder(vest, chart)).p15.x).toBeCloseTo(book, 6);
    expect(calcJacketBlock(withShoulder(vest, chart + 2)).p15.x).toBeCloseTo(book + 1, 6);
    expect(calcJacketBlock(withShoulder(vest, chart - 30)).p15.x).toBeCloseTo(book - 2.5, 6);
  });

  it("changes the хантааз's pattern", () => {
    const chart = chartShoulderWidth(vest.measurements.chest);
    expect(JSON.stringify(draftPattern(withShoulder(vest, chart + 3)))).not.toBe(JSON.stringify(draftPattern(vest)));
  });

  it("falls back to the chart's width, and is dropped by a garment that does not ask it", () => {
    expect(measurementOf(vest.measurements, "shoulder") % 0.5).toBe(0);
    expect(applyGarmentKind(withShoulder(vest, 42), "jacket").measurements.shoulder).toBeUndefined();
    expect(applyGarmentKind(withShoulder(vest, 42), "vest").measurements.shoulder).toBe(42);
  });
});
