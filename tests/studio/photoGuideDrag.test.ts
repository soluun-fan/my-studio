import { describe, expect, it } from "vitest";
import { draggedLengths } from "@/app/(main)/studio/_features/draggedLengths";
import { DEFAULT_SPEC } from "@/lib/constants";
import { alongArm } from "@/lib/photo/alongArm";
import { photoReviewSchema } from "@/lib/photo/photoReviewSchema";
import { pointOnArm } from "@/lib/photo/pointOnArm";
import type { PhotoGuides } from "@/types/photo";

const guides: PhotoGuides = {
  ladder: { shoulder: 0.2, hipJoint: 0.5, knee: 0.75, ankle: 0.95 },
  arm: [{ x: 0.6, y: 0.2 }, { x: 0.65, y: 0.35 }, { x: 0.68, y: 0.5 }],
  hemY: 0.55,
  sleeveAt: 0.4,
};

describe("photo review card 3: dragging the hem and sleeve end on the photo", () => {
  it("finds the place on the arm a point was dragged to, and back", () => {
    for (const along of [0, 0.4, 1, 1.7, 2]) expect(alongArm(guides.arm, pointOnArm(guides.arm, along), 0.75)).toBeCloseTo(along, 5);
  });

  it("a hem dragged lower makes the garment longer, a sleeve end dragged down the arm a longer sleeve", () => {
    const hip = draggedLengths(DEFAULT_SPEC, guides, { hemY: 0.5 }), knee = draggedLengths(DEFAULT_SPEC, guides, { hemY: 0.6 });
    expect(knee.measurements.length).toBeGreaterThan(hip.measurements.length);
    const short = draggedLengths(DEFAULT_SPEC, guides, { sleeveAt: 0.3 }), elbow = draggedLengths(DEFAULT_SPEC, guides, { sleeveAt: 1 });
    expect(elbow.measurements.sleeve).toBeGreaterThan(short.measurements.sleeve);
  });

  it("leaves the spec as it was for a hem above the shoulders", () => {
    expect(draggedLengths(DEFAULT_SPEC, guides, { hemY: 0.1 })).toBe(DEFAULT_SPEC);
  });

  it("keeps the guides with the reading in the tab, checked", () => {
    const review = { items: [], quality: null, isPersonFound: true, guides };
    expect(photoReviewSchema.safeParse(review).success).toBe(true);
    expect(photoReviewSchema.safeParse({ ...review, guides: { ...guides, arm: [] } }).success).toBe(false);
  });
});
