import { describe, expect, it } from "vitest";
import { photoReviewSchema } from "@/lib/photo/photoReviewSchema";
import { shapeHints } from "@/lib/photo/shapeHints";
import type { GarmentShape } from "@/types/photo";

const shape = (chest: number | null, waist: number | null, hem: number | null): GarmentShape => ({ chest, waist, hem, neckDepth: -0.05, neckWidth: 0.3 });

describe("what the garment's measured shape suggests (provisional borders)", () => {
  it("a top's chest width suggests its fit; trousers and skirts have none", () => {
    expect(shapeHints(shape(1.0, 0.9, 1.0), "tee").fit).toBe("slim");
    expect(shapeHints(shape(1.25, 1.2, 1.2), "tee").fit).toBe("regular");
    expect(shapeHints(shape(1.6, 1.5, 1.5), "dress").fit).toBe("oversized");
    expect(shapeHints(shape(1.6, 1.5, 1.5), "pants")).toEqual({ fit: null, skirt: null });
  });

  it("a hem much wider than the waist is a flared skirt, on a dress or skirt only", () => {
    expect(shapeHints(shape(1.1, 0.9, 1.6), "dress").skirt).toBe("flared");
    expect(shapeHints(shape(null, 1.0, 1.1), "skirt")).toEqual({ fit: null, skirt: "straight" });
    expect(shapeHints(shape(1.1, 0.9, 1.6), "tee").skirt).toBeNull();
  });

  it("the review kept in the tab may carry the shape; a broken one is refused", () => {
    const review = { items: [], quality: null, isPersonFound: true };
    expect(photoReviewSchema.safeParse({ ...review, shape: shape(1.2, 1.1, 1.3), hints: { fit: "regular", skirt: null } }).success).toBe(true);
    expect(photoReviewSchema.safeParse(review).success).toBe(true);
    expect(photoReviewSchema.safeParse({ ...review, shape: shape(99, 1, 1) }).success).toBe(false);
  });
});
