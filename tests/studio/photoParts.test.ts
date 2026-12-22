import { describe, expect, it } from "vitest";
import { photoLeftOut } from "@/app/(main)/studio/_features/photoLeftOut";
import { DEFAULT_SPEC } from "@/lib/constants";
import { addedPartsReadingSchema } from "@/lib/ai/schema/addedPartsReadingSchema";
import { getDictionary } from "@/lib/i18n/getDictionary";
import { readPartsReview } from "@/lib/parts/readPartsReview";
import { readingToParts } from "@/lib/parts/readingToParts";
import { photoReviewSchema } from "@/lib/photo/photoReviewSchema";
import type { GarmentSpec } from "@/types/pattern";

const read = (parts: object[]) => addedPartsReadingSchema.parse(parts.map((part) => ({ depth: "medium", gather: "some", flare: "none", tiers: "one", ...part })))!;
const reviewOf = (parts: object[], spec: GarmentSpec = DEFAULT_SPEC) => { const named = read(parts); return readPartsReview(named, readingToParts(named, spec)); };

describe("the parts found on the photo card (plan E6)", () => {
  it("keeps how sure the reader was of each part, a tier as sure as the tiers it was read with", () => {
    const { parts, leftOut } = reviewOf([{ name: "tier", on: "hem", tiers: "two", confidence: "low" }, { name: "bell_cuff", on: "sleeve_hem", confidence: "high" }, { name: "patch", on: "front" }]);
    expect(parts).toEqual([{ id: "part-1", confidence: "low" }, { id: "part-2", confidence: "low" }, { id: "part-3", confidence: "high" }, { id: "part-4", confidence: "medium" }]);
    expect(leftOut).toBeUndefined();
  });
  it("follows a waist part to the hem of a tee, and names what the garment has no place for", () => {
    expect(reviewOf([{ name: "peplum", on: "waist", confidence: "low" }]).parts).toEqual([{ id: "part-1", confidence: "low" }]);
    const skirt = reviewOf([{ name: "cape_collar", on: "neckline" }, { name: "ruffle", on: "hem" }], { ...DEFAULT_SPEC, kind: "skirt" });
    expect(skirt).toEqual({ parts: [{ id: "part-1", confidence: "medium" }], leftOut: ["cape_collar"] });
  });
  it("passes the tab's check, and says what was left out once, in both languages", () => {
    const review = { items: [], quality: null, isPersonFound: false, ...reviewOf([{ name: "cape_collar", on: "neckline" }, { name: "bell_cuff", on: "sleeve_hem" }], { ...DEFAULT_SPEC, kind: "pants" }) };
    expect(photoReviewSchema.parse(JSON.parse(JSON.stringify(review)))).toEqual(review);
    expect(photoLeftOut(["hood", "cuffs"], review.leftOut, getDictionary("en"))).toEqual(["hood", "cuffs", "cape collar"]);
    expect(photoLeftOut([], review.leftOut, getDictionary("mn"))).toHaveLength(2);
  });
});
