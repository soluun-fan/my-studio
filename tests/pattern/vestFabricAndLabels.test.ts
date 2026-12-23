import { describe, expect, it } from "vitest";
import { DEFAULT_SPEC } from "@/lib/constants";
import { applyGarmentKind } from "@/lib/pattern/applyGarmentKind";
import { draftPattern } from "@/lib/pattern/draftPattern";
import { estimateYardage } from "@/lib/pattern/estimateYardage";
import { labelLines } from "@/lib/pattern/labelLines";

describe("the хантааз's fabric and its pieces' names (2026-12-23)", () => {
  it("asks for less than 2.5 m of 150 cm fabric for a 58 cm vest (it asked for 3.0 m: a facing took a row of its own)", () => {
    const base = applyGarmentKind(DEFAULT_SPEC, "vest");
    for (const chest of [84, 96]) expect(estimateYardage(draftPattern({ ...base, measurements: { ...base.measurements, chest, length: 58 } })).meters).toBeLessThan(2.5);
  });

  it("breaks a long name on a narrow piece into lines that fit it, and leaves a short one whole", () => {
    expect(labelLines("ДОТОР ЭНГЭР", 27, 2)).toEqual(["ДОТОР ЭНГЭР"]);
    const lines = labelLines("АРЫН СУГАНЫ ӨНГӨЛГӨӨ", 11.4, 2);
    expect(lines).toEqual(["АРЫН", "СУГАНЫ", "ӨНГӨЛГӨӨ"]);
  });
});
