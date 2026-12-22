import { describe, expect, it } from "vitest";
import { readSpecParams } from "@/app/(main)/studio/_features/readSpecParams";
import { teePhotoReadingSchema } from "@/lib/ai/schema/teePhotoReadingSchema";
import { DEFAULT_SPEC } from "@/lib/constants";
import { applyGarmentKind } from "@/lib/pattern/applyGarmentKind";
import { draftPattern } from "@/lib/pattern/draftPattern";
import { studioSpecHref } from "@/lib/pattern/studioSpecHref";
import { withTrimDyes } from "@/lib/pattern/withTrimDyes";
import { maskCuffColour } from "@/lib/photo/maskCuffColour";
import { photoReview } from "@/lib/photo/photoReview";
import { withPhotoTrims } from "@/lib/photo/withPhotoTrims";
import type { TeePhotoReading } from "@/types/ai";
import type { PhotoPose } from "@/types/photo";

const seen = <Value>(value: Value) => ({ value, confidence: "high" as const, source: "detected" as const });
const W = 200, H = 400;
const point = (x: number, y: number) => ({ x, y, visibility: 0.9 });
const POSE: PhotoPose = {
  shoulderL: point(140, 100), shoulderR: point(60, 100), elbowL: point(150, 160), elbowR: point(50, 160), wristL: point(152, 215), wristR: point(48, 215),
  hipL: point(125, 220), hipR: point(75, 220), kneeL: point(125, 300), kneeR: point(75, 300), ankleL: point(125, 380), ankleR: point(75, 380),
};
function photo(paint: (x: number, y: number) => number[] | null) {
  const data = new Uint8ClampedArray(W * H * 4), isClothes = new Uint8Array(W * H);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const rgb = paint(x, y), at = y * W + x;
    if (rgb) isClothes[at] = 1;
    data.set([...(rgb ?? [90, 90, 90]), 255], at * 4);
  }
  return { pixels: { data, width: W, height: H }, mask: { isClothes, width: W, height: H } };
}
const PINK = [200, 80, 110], WHITE = [245, 242, 235];
const isGarment = (x: number, y: number) => y > 60 && y < 390 && x > 35 && x < 165;
const DEEL = applyGarmentKind(DEFAULT_SPEC, "deel");

describe("a deel's contrast cuff", () => {
  it("finds white turned-back cuffs on a pink deel from the pixels at the sleeve ends, and none on plain sleeves", () => {
    const isCuff = (x: number, y: number) => y > 190 && y < 225 && (x < 62 || x > 138);
    const cuffed = photo((x, y) => (!isGarment(x, y) ? null : isCuff(x, y) ? WHITE : PINK));
    expect(maskCuffColour(cuffed.pixels, cuffed.mask, POSE)).toBe("#f5f2eb");
    const plain = photo((x, y) => (isGarment(x, y) ? PINK : null));
    expect(maskCuffColour(plain.pixels, plain.mask, POSE)).toBeNull();
  });

  it("reads 'plain' when a reader leaves the cuff out, and lists it on a deel's review", () => {
    const parsed = teePhotoReadingSchema.shape.cuff.parse(undefined);
    expect(parsed.value).toBe("plain");
    const base = { garment: "deel", fit: seen("regular"), print: seen("plain"), fabric: seen("satin"), lengthClass: seen("long"), sleeve: seen("long"), beltWidth: seen("medium"), details: [], trimColour: seen("none"), knotButtons: seen("few"), cuff: seen("contrast") };
    expect(photoReview(base as unknown as TeePhotoReading, "deel", null).items.map(({ field }) => field)).toContain("cuff");
  });

  it("cuts the sleeve facings in the cuff's colour, keeps it through the studio link, and only when the reader saw a cuff", () => {
    const read = { trimColour: seen("none" as const), knotButtons: seen("few" as const) };
    const cuffed = withPhotoTrims(DEEL, { ...read, cuff: seen("contrast" as const) }, { beltHex: null, trimHex: null, cuffHex: "#f5f2eb" });
    expect(cuffed.prints?.pieces?.deelSleeveFacing).toEqual({ hex: "#f5f2eb", print: "plain" });
    expect(withPhotoTrims(DEEL, { ...read, cuff: seen("plain" as const) }, { beltHex: null, trimHex: null, cuffHex: "#f5f2eb" }).prints?.pieces?.deelSleeveFacing).toBeUndefined();
    expect(draftPattern(cuffed).pieces.some(({ id }) => id === "deelSleeveFacing")).toBe(true);
    const href = studioSpecHref(cuffed);
    expect(href).toContain("cuffHex=%23f5f2eb");
    const params = Object.fromEntries(new URL(href, "http://x").searchParams);
    expect(readSpecParams(params)?.prints?.pieces?.deelSleeveFacing?.hex).toBe("#f5f2eb");
    expect(withTrimDyes(cuffed, { cuffHex: null }).prints?.pieces?.deelSleeveFacing).toBeUndefined();
  });
});
