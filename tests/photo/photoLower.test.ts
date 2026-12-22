import { describe, expect, it } from "vitest";
import { lowerOutfitGarment } from "@/app/(main)/studio/_features/lowerOutfitGarment";
import { outfitLowerOf } from "@/app/(main)/studio/_features/outfitLowerOf";
import { outfitColour } from "@/app/(main)/studio/_features/outfitColour";
import { outfitSchema } from "@/app/(main)/studio/_features/outfitSchema";
import { readLowerParams } from "@/app/(main)/studio/_features/readLowerParams";
import { teePhotoReadingSchema } from "@/lib/ai/schema/teePhotoReadingSchema";
import { DEFAULT_SPEC } from "@/lib/constants";
import { draftPattern } from "@/lib/pattern/draftPattern";
import { garmentKind } from "@/lib/pattern/garmentKind";
import { lowerOfReading } from "@/lib/photo/lowerOfReading";
import { maskLowerColour } from "@/lib/photo/maskLowerColour";
import { photoReviewSchema } from "@/lib/photo/photoReviewSchema";
import { withLowerHref } from "@/lib/photo/withLowerHref";
import { withLowerReview } from "@/lib/photo/withLowerReview";
import type { PhotoPose } from "@/types/photo";

const seen = <Value>(value: Value, source: "detected" | "guessed" = "detected", confidence: "high" | "medium" | "low" = "high") => ({ value, confidence, source });
const W = 200, H = 400;
const point = (x: number, y: number) => ({ x, y, visibility: 0.9 });
/** A front view: shoulders at y 100, hip joints at y 220, knees at y 300. */
const POSE: PhotoPose = {
  shoulderL: point(140, 100), shoulderR: point(60, 100), elbowL: point(150, 160), elbowR: point(50, 160), wristL: point(152, 215), wristR: point(48, 215),
  hipL: point(125, 220), hipR: point(75, 220), kneeL: point(125, 300), kneeR: point(75, 300), ankleL: point(125, 380), ankleR: point(75, 380),
};

/** A photo and its clothes mask: `paint` gives each pixel's cloth colour, or null for skin or background. */
function photo(paint: (x: number, y: number) => number[] | null) {
  const data = new Uint8ClampedArray(W * H * 4), isClothes = new Uint8Array(W * H);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const rgb = paint(x, y), at = y * W + x;
    if (rgb) isClothes[at] = 1;
    data.set([...(rgb ?? [225, 180, 150]), 255], at * 4);
  }
  return { pixels: { data, width: W, height: H }, mask: { isClothes, width: W, height: H } };
}
const WHITE = [235, 235, 230], INDIGO = [40, 60, 110];
const onBody = (x: number) => x > 40 && x < 160;

describe("what a photo shows worn below the top (coverage audit item 1)", () => {
  it("measures the trousers' colour on the thighs, below the tee's hem", () => {
    const { pixels, mask } = photo((x, y) => (!onBody(x) || y < 60 ? null : y < 235 ? WHITE : INDIGO));
    expect(maskLowerColour(pixels, mask, POSE, 235)).toBe("#283c6e");
    // Without the hem known, from the hip joints down: still the trousers once past the tee's last rows.
    expect(maskLowerColour(pixels, mask, POSE, null)).toBe("#283c6e");
  });

  it("finds no colour on bare legs, or where the top covers the thighs", () => {
    const shorts = photo((x, y) => (!onBody(x) || y < 60 || y > 226 ? null : y < 215 ? WHITE : INDIGO));
    expect(maskLowerColour(shorts.pixels, shorts.mask, POSE, 215)).toBeNull();
    const tunic = photo((x, y) => (!onBody(x) || y < 60 ? null : WHITE));
    expect(maskLowerColour(tunic.pixels, tunic.mask, POSE, 300)).toBeNull();
  });

  it("puts it on only under a tee or jacket, and only when the reader saw it", () => {
    const reading = { lowerGarment: seen("jeans" as const), lowerFit: seen("wide" as const), lowerLength: seen("long" as const) };
    expect(lowerOfReading(reading, "tee", "#283c6e")).toEqual({ kind: "jeans", fit: "wide", length: "long", hex: "#283c6e" });
    expect(lowerOfReading(reading, "jacket", null)).toEqual({ kind: "jeans", fit: "wide", length: "long" });
    expect(lowerOfReading(reading, "dress", "#283c6e")).toBeNull();
    expect(lowerOfReading({ ...reading, lowerGarment: seen("jeans" as const, "guessed", "low") }, "tee", null)).toBeNull();
    expect(lowerOfReading({ ...reading, lowerGarment: seen("skirt" as const, "detected", "low") }, "tee", null)).toBeNull();
    expect(lowerOfReading({ ...reading, lowerGarment: seen("none" as const) }, "tee", null)).toBeNull();
    // Shorts are short whatever length was named; a reading without the field (older readers) puts nothing on.
    expect(lowerOfReading({ ...reading, lowerGarment: seen("shorts" as const) }, "tee", null)?.length).toBe("short");
    expect(lowerOfReading({}, "tee", "#283c6e")).toBeNull();
  });

  it("reads as none when a reader leaves it out", () => {
    const { lowerGarment, lowerFit, lowerLength } = teePhotoReadingSchema.shape;
    expect(lowerGarment.parse(undefined)).toEqual({ value: "none", confidence: "low", source: "guessed" });
    expect(lowerFit.parse(undefined).value).toBe("regular");
    expect(lowerLength.parse(undefined).value).toBe("long");
  });

  it("travels to the studio in its link and back", () => {
    const lower = { kind: "skirt", fit: "slim", length: "medium", hex: "#283c6e" } as const;
    const href = withLowerHref("/studio?garment=tee&fit=regular", lower);
    const params = Object.fromEntries(new URL(href, "http://x").searchParams);
    expect(readLowerParams(params)).toEqual(lower);
    expect(withLowerHref("/studio?garment=tee", null)).toBe("/studio?garment=tee");
    expect(readLowerParams({ garment: "tee" })).toBeUndefined();
    expect(readLowerParams({ lower: "jeans", lowerFit: "baggy", lowerHex: "red" })).toEqual({ kind: "jeans", fit: "regular", length: "long" });
  });

  it("is drafted as trousers or a skirt to the edited garment's measurements, in its fit, length and colour", () => {
    const edited = { ...DEFAULT_SPEC, measurements: { ...DEFAULT_SPEC.measurements, waist: 80, hip: 104 } };
    const jeans = lowerOutfitGarment({ kind: "jeans", fit: "wide", length: "long", hex: "#283c6e" }, edited);
    expect(garmentKind(jeans.spec)).toBe("pants");
    expect(jeans).toMatchObject({ fabric: "denim", hex: "#283c6e", spec: { style: { legShape: "wide", fit: "oversized" }, measurements: { waist: 80, hip: 104, length: 105 } } });
    const skirt = lowerOutfitGarment({ kind: "skirt", fit: "regular", length: "short" }, edited);
    expect(skirt).toMatchObject({ fabric: "wool", spec: { kind: "skirt", measurements: { length: 42 } } });
    expect(skirt.hex).toBeUndefined();
    expect(lowerOutfitGarment({ kind: "trousers", fit: "slim", length: "medium" }, edited).spec.style.legShape).toBe("tapered");
    for (const garment of [jeans, skirt]) expect(draftPattern(garment.spec).pieces.length).toBeGreaterThan(1);
    // Saved with the outfit (autosave and project file) and shown in its own colour, else its kind's.
    expect(outfitSchema.parse([jeans])[0].hex).toBe("#283c6e");
    expect(outfitColour(jeans)).toBe("#283c6e");
    expect(outfitColour(skirt)).toBe("#232323");
  });

  it("adds a row to the photo review that the studio accepts", () => {
    const review = { items: [{ field: "fit" as const, confidence: "high" as const, note: "detected" as const }], quality: null, isPersonFound: true };
    const lower = { kind: "jeans", fit: "regular", length: "long" } as const;
    const withRow = withLowerReview(review, lower, { lowerGarment: seen("jeans" as const, "detected", "medium") });
    expect(withRow.items.at(-1)).toEqual({ field: "lower", confidence: "medium", note: "detected" });
    expect(photoReviewSchema.parse(withRow).lower).toBe("jeans");
    expect(withLowerReview(review, null, {})).toBe(review);
    // A deel's cuff row checks too.
    expect(photoReviewSchema.safeParse({ ...review, items: [{ field: "cuff", confidence: "low", note: "guessed" }] }).success).toBe(true);
  });
});

describe("the 3D Underneath picker over a photo's lower garment", () => {
  it("takes the outfit's one garment under the top when it is trousers or a skirt, and nothing else", () => {
    const jeans = lowerOutfitGarment({ kind: "jeans", fit: "regular", length: "long" }, DEFAULT_SPEC);
    expect(outfitLowerOf([jeans])).toEqual({ garment: jeans, kind: "pants" });
    expect(outfitLowerOf([{ ...jeans, isHidden: true }])?.kind).toBe("pants");
    expect(outfitLowerOf([{ ...jeans, isOver: true }])).toBeNull();
    expect(outfitLowerOf([jeans, jeans])).toBeNull();
    expect(outfitLowerOf([{ spec: DEFAULT_SPEC, fabric: "jersey" }])).toBeNull();
    expect(outfitLowerOf(undefined)).toBeNull();
  });
});
