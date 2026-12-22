import { describe, expect, it } from "vitest";
import { DEFAULT_SPEC } from "@/lib/constants";
import { splitReview } from "@/lib/photo/splitReview";
import type { PhotoReview } from "@/types/photo";

const REVIEW: PhotoReview = {
  items: [
    { field: "fit", confidence: "high", note: "measured" },
    { field: "fabric", confidence: "high", note: "detected" },
    { field: "print", confidence: "medium", note: "detected" },
  ],
  quality: null,
  isPersonFound: true,
};
const first = { spec: DEFAULT_SPEC, look: { fabric: "satin", print: "plain" } } as const;

describe("splitting a review where two readings disagree", () => {
  it("changes nothing without a second reading or when they agree", () => {
    expect(splitReview(REVIEW, first, null)).toBe(REVIEW);
    expect(splitReview(REVIEW, first, first).items).toEqual(REVIEW.items);
  });

  it("marks a choice the readings disagree on as split, with the other answer", () => {
    const items = splitReview(REVIEW, first, { spec: DEFAULT_SPEC, look: { fabric: "silk", print: "plain" } }).items;
    expect(items[1]).toEqual({ field: "fabric", confidence: "low", note: "split", other: "silk" });
    expect(items[2]).toEqual(REVIEW.items[2]);
  });

  it("asks about a sleeve length only when the two are far apart", () => {
    const review: PhotoReview = { ...REVIEW, items: [{ field: "sleeve", confidence: "medium", note: "estimated" }] };
    const sleeve = (cm: number) => ({ spec: { ...DEFAULT_SPEC, measurements: { ...DEFAULT_SPEC.measurements, sleeve: cm } }, look: first.look });
    expect(splitReview(review, sleeve(60), sleeve(58.5)).items[0].note).toBe("estimated");
    expect(splitReview(review, sleeve(60), sleeve(20)).items[0]).toMatchObject({ note: "split", other: 20 });
  });

  it("leaves what the photo's pixels measured alone", () => {
    const loose = { ...DEFAULT_SPEC, style: { ...DEFAULT_SPEC.style, fit: "oversized" as const } };
    expect(splitReview(REVIEW, first, { spec: loose, look: first.look }).items[0]).toEqual(REVIEW.items[0]);
  });
});
