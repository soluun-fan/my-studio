import { describe, expect, it } from "vitest";
import { DEFAULT_SPEC } from "@/lib/constants";
import { segmentText as enText } from "@/lib/i18n/en/segmentText";
import { segmentText as mnText } from "@/lib/i18n/mn/segmentText";
import { draftPattern } from "@/lib/pattern/draftPattern";
import { outlineSegments } from "@/lib/pattern/outlineSegments";
import { segmentName } from "@/app/(main)/studio/_features/segmentName";

const outlineOf = (id: string) => outlineSegments(draftPattern(DEFAULT_SPEC).pieces.find((piece) => piece.id === id)!).map((at) => at.segment);

describe("segmentName", () => {
  it("gives every edge of a piece a different name", () => {
    for (const id of ["front", "back", "sleeve", "neckband"]) {
      const outline = outlineOf(id);
      for (const text of [enText, mnText]) {
        const names = outline.map((_, index) => segmentName(outline, index, text));
        expect(new Set(names).size).toBe(names.length);
      }
    }
  });

  it("numbers a repeated edge and leaves a single one plain", () => {
    const outline = outlineOf("front");
    const names = outline.map((_, index) => segmentName(outline, index, enText));
    expect(names).toContain("Side seam 1");
    expect(names).toContain("Side seam 2");
    expect(names).toContain("Shoulder");
  });
});
