import { describe, expect, it } from "vitest";
import { readSpecParams } from "@/app/(main)/studio/_features/readSpecParams";
import { reviewChoices } from "@/app/(main)/studio/_features/reviewChoices";
import { specSchema } from "@/app/(main)/studio/_features/specSchema";
import { teePhotoReadingSchema } from "@/lib/ai/schema/teePhotoReadingSchema";
import { DEFAULT_SPEC } from "@/lib/constants";
import { applyGarmentKind } from "@/lib/pattern/applyGarmentKind";
import { draftPattern } from "@/lib/pattern/draftPattern";
import { sashPatternOf } from "@/lib/pattern/sashPatternOf";
import { studioSpecHref } from "@/lib/pattern/studioSpecHref";
import { withSashLook } from "@/lib/pattern/withSashLook";
import { maskBeltPalette } from "@/lib/photo/maskBeltPalette";
import { maskTrimColourFine } from "@/lib/photo/maskTrimColourFine";
import { photoReview } from "@/lib/photo/photoReview";
import { photoReviewSchema } from "@/lib/photo/photoReviewSchema";
import { withPhotoTrims } from "@/lib/photo/withPhotoTrims";
import type { TeePhotoReading } from "@/types/ai";
import type { GarmentSpec } from "@/types/pattern";
import type { PhotoPose } from "@/types/photo";

// D-77: how wide the edging shows, the sash's own surface and what is worn at the waist, read from the photo and kept in the design.
const seen = <Value>(value: Value) => ({ value, confidence: "high" as const, source: "detected" as const });
const base = applyGarmentKind(DEFAULT_SPEC, "deel");
const DEEL: GarmentSpec = { ...base, style: { ...base.style, hasSash: true } };
const READ = { trimColour: seen("contrast" as const), knotButtons: seen("few" as const), trimWidth: seen("band" as const), sashPattern: seen("striped" as const), beltKind: seen("cord_tassels" as const) };

const W = 200, H = 400;
const point = (x: number, y: number) => ({ x, y, visibility: 0.9 });
const POSE = {
  shoulderL: point(140, 100), shoulderR: point(60, 100), elbowL: point(150, 160), elbowR: point(50, 160), wristL: point(152, 215), wristR: point(48, 215),
  hipL: point(125, 220), hipR: point(75, 220), kneeL: point(125, 300), kneeR: point(75, 300), ankleL: point(125, 380), ankleR: point(75, 380),
} as PhotoPose;
function photo(paint: (x: number, y: number) => number[] | null) {
  const data = new Uint8ClampedArray(W * H * 4), isClothes = new Uint8Array(W * H);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const rgb = paint(x, y), at = y * W + x;
    if (rgb) isClothes[at] = 1;
    data.set([...(rgb ?? [240, 240, 240]), 255], at * 4);
  }
  return { pixels: { data, width: W, height: H }, mask: { isClothes, width: W, height: H } };
}
const isGarment = (x: number, y: number) => y > 60 && y < 390 && x > 35 && x < 165;
const BLUE = [40, 70, 160], GOLD = [215, 170, 50], GREEN = [40, 130, 60], NAVY = [30, 40, 110], CREAM = [230, 220, 190], MAROON = [160, 40, 50];

describe("a sash's colours from the photo (D-77)", () => {
  it("takes a striped sash's largest colour and its second, not their mean (photo 36: gold and green read whitish)", () => {
    const striped = photo((x, y) => (!isGarment(x, y) ? null : y > 180 && y < 204 ? (Math.floor((y - 180) / 4) % 3 === 1 ? GREEN : GOLD) : BLUE));
    expect(maskBeltPalette(striped.pixels, striped.mask, POSE)).toEqual({ hex: "#d7aa32", accentHex: "#28823c" });
  });

  it("takes an embroidered sash's ground, not a grey of ground and thread (photo 3: navy read slate)", () => {
    const embroidered = photo((x, y) => (!isGarment(x, y) ? null : y > 180 && y < 204 ? ((x + y) % 5 === 0 ? CREAM : NAVY) : MAROON));
    expect(maskBeltPalette(embroidered.pixels, embroidered.mask, POSE)?.hex).toBe("#1e286e");
  });
});

describe("trim looks read into the studio (D-77)", () => {
  it("keeps a wide band, a corded belt and a striped sash in the design, in the photo's colours, without changing the pattern", () => {
    const spec = withPhotoTrims(DEEL, READ, { beltHex: "#d7aa32", beltAccentHex: "#28823c", trimHex: "#ebe1c8" });
    expect(spec.style.deelTrimWidth).toBe("band");
    expect(spec.style.beltKind).toBe("cord");
    expect(spec.prints?.pieces?.sash).toEqual({ hex: "#d7aa32", print: "stripes", printHex: "#28823c" });
    expect(specSchema.safeParse(spec).success).toBe(true);
    const ids = (garment: GarmentSpec) => draftPattern(garment).pieces.map(({ id }) => id);
    expect(ids(spec)).toEqual(ids(withPhotoTrims(DEEL, { trimColour: READ.trimColour, knotButtons: READ.knotButtons }, { beltHex: "#d7aa32", trimHex: "#ebe1c8" })));
  });

  it("draws no band without an edging colour found, and no belt look without a sash", () => {
    expect(withPhotoTrims(DEEL, READ, { trimHex: null }).style.deelTrimWidth).toBeUndefined();
    const sashless = withPhotoTrims(base, READ, null);
    expect(sashless.style.beltKind).toBeUndefined();
    expect(sashless.prints?.pieces?.sash).toBeUndefined();
  });

  it("opens the studio link with the same looks", () => {
    const spec = withPhotoTrims(DEEL, { ...READ, beltKind: seen("leather_buckle" as const), sashPattern: seen("embroidered" as const) }, { beltHex: "#1e286e", trimHex: "#ebe1c8" });
    const opened = readSpecParams(Object.fromEntries(new URL(studioSpecHref(spec), "http://uran.local").searchParams));
    expect(opened?.style).toMatchObject({ deelTrimWidth: "band", beltKind: "leather" });
    expect(opened?.prints?.pieces?.sash).toEqual(spec.prints?.pieces?.sash);
    expect(sashPatternOf(spec)).toBe("embroidered");
  });

  it("changes on the card: back to a tied sash, brocade in the sash's own colour, plain takes the print away", () => {
    const corded = withPhotoTrims(DEEL, READ, { beltHex: "#d7aa32" });
    expect(withSashLook(corded, { kind: null }).style.beltKind).toBeUndefined();
    expect(withSashLook(corded, { pattern: "brocade" }).prints?.pieces?.sash).toEqual({ hex: "#d7aa32", print: "brocade", printHex: "#e0bd5f" });
    expect(sashPatternOf(withSashLook(corded, { pattern: "plain" }))).toBe("plain");
  });

  it("asks each on a deel's review card, a reader that left them out reads the first value, and the card's state still loads", () => {
    expect(teePhotoReadingSchema.shape.trimWidth.parse(undefined).value).toBe("line");
    expect(teePhotoReadingSchema.shape.sashPattern.parse(undefined).value).toBe("plain");
    expect(teePhotoReadingSchema.shape.beltKind.parse(undefined).value).toBe("sash");
    const reading = { garment: "deel", fit: seen("regular"), print: seen("plain"), fabric: seen("wool"), lengthClass: seen("long"), sleeve: seen("long"), beltWidth: seen("wide"), details: ["belt"], cuff: seen("plain"), ...READ };
    const review = photoReview(reading as unknown as TeePhotoReading, "deel", null);
    expect(review.items.map(({ field }) => field)).toEqual(expect.arrayContaining(["trimWidth", "beltKind", "sashPattern", "cuff"]));
    expect(photoReviewSchema.safeParse(review).success).toBe(true);
    expect(reviewChoices("beltKind", "deel", "sash")).toEqual(["sash", "leather", "plates", "cord", "corset"]);
  });
});

describe("a thin edging looked for in a finer crop (D-77)", () => {
  it("lays the scan's clothes mask and the pose over a crop three times finer and finds the piping's colour there", () => {
    const zoom = 3, width = W * zoom, height = H * zoom, data = new Uint8ClampedArray(width * height * 4);
    const isCollar = (x: number, y: number) => y > 80 && y < 83 && x > 80 && x < 120;
    const isCuff = (x: number, y: number) => y > 205 && y < 209 && (x < 60 || x > 140);
    for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) {
      const [px, py] = [x / zoom, y / zoom];
      data.set([...(!isGarment(px, py) ? [240, 240, 240] : isCollar(px, py) || isCuff(px, py) ? CREAM : MAROON), 255], (y * width + x) * 4);
    }
    const { mask } = photo((x, y) => (isGarment(x, y) ? MAROON : null));
    expect(maskTrimColourFine({ pixels: { data, width, height }, left: 0, top: 0, zoom }, mask, POSE, 1)).toBe("#e6dcbe");
  });
});
