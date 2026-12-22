import { describe, expect, it } from "vitest";
import { photoReview } from "@/lib/photo/photoReview";
import { photoReviewSchema } from "@/lib/photo/photoReviewSchema";
import type { TeePhotoReading } from "@/types/ai";

const seen = <Value>(value: Value, confidence: "high" | "medium" | "low" = "high", source: "detected" | "guessed" = "detected") => ({ value, confidence, source });
const READING: TeePhotoReading = {
  garment: "tee", fit: seen("regular"), neckline: seen("crew", "low"), skirtShape: seen("straight", "low", "guessed"), sleeveStyle: seen("setIn", "low", "guessed"), sleeve: seen("short", "medium", "guessed"), bodyLength: seen("regular"),
  collar: seen("none"), deelCollar: seen("stand"), deelSleeveEnd: seen("plain"), deelOpening: seen("right"), lengthClass: seen("medium", "medium"), fabric: seen("jersey"), hemShape: seen("straight"), beltWidth: seen("narrow"), trimColour: seen("none"), knotButtons: seen("none"), cuff: seen("plain"), trimWidth: seen("line"), sashPattern: seen("plain"), beltKind: seen("sash"), sideSlits: seen("none"), legShape: seen("straight"), clothKind: seen("knit"), clothWeight: seen("medium"), clothDrape: seen("soft"), clothSheen: seen("matt"), clothStretch: seen("some"), clothSurface: seen("smooth"), print: seen("plain"), garmentBox: { left: 200, top: 150, right: 800, bottom: 950 }, details: [],
};

describe("the studio's review of a photo reading", () => {
  it("lengths measured on the body say so; without a person they are estimated from the garment type", () => {
    const measured = photoReview(READING, "tee", { hem: { rung: "hipJoint", share: 0.4 }, sleeveAt: 0.9, quality: null });
    expect(measured.items.find((item) => item.field === "length")).toEqual({ field: "length", confidence: "high", note: "measured" });
    expect(measured.items.find((item) => item.field === "sleeve")?.note).toBe("measured");
    expect(measured.isPersonFound).toBe(true);
    const flat = photoReview(READING, "tee", null);
    expect(flat.items.find((item) => item.field === "length")).toEqual({ field: "length", confidence: "medium", note: "estimated" });
    expect(flat.items.find((item) => item.field === "sleeve")?.note).toBe("guessed");
    expect(flat.isPersonFound).toBe(false);
  });

  it("keeps the AI's confidence, has no neckline or sleeve for skirts and trousers, and passes its own check", () => {
    const review = photoReview(READING, "skirt", { hem: null, sleeveAt: null, quality: "leaning" });
    expect(review.items.map((item) => item.field)).toEqual(["fit", "length", "fabric", "print"]);
    expect(review.items.find((item) => item.field === "length")?.confidence).toBe("medium");
    expect(review.quality).toBe("leaning");
    expect(photoReviewSchema.safeParse(JSON.parse(JSON.stringify(review))).success).toBe(true);
    expect(photoReviewSchema.safeParse({ ...review, items: [{ field: "colour", confidence: "high", note: "measured" }] }).success).toBe(false);
  });
});
