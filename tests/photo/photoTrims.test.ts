import { describe, expect, it } from "vitest";
import { readSpecParams } from "@/app/(main)/studio/_features/readSpecParams";
import { specSchema } from "@/app/(main)/studio/_features/specSchema";
import { teePhotoReadingSchema } from "@/lib/ai/schema/teePhotoReadingSchema";
import { DEFAULT_SPEC } from "@/lib/constants";
import { applyGarmentKind } from "@/lib/pattern/applyGarmentKind";
import { draftPattern } from "@/lib/pattern/draftPattern";
import { studioSpecHref } from "@/lib/pattern/studioSpecHref";
import { maskBeltColour } from "@/lib/photo/maskBeltColour";
import { maskTrimColour } from "@/lib/photo/maskTrimColour";
import { photoReview } from "@/lib/photo/photoReview";
import { withPhotoTrims } from "@/lib/photo/withPhotoTrims";
import type { TeePhotoReading } from "@/types/ai";
import type { GarmentSpec } from "@/types/pattern";
import type { PhotoPose } from "@/types/photo";

const seen = <Value>(value: Value, source: "detected" | "guessed" = "detected") => ({ value, confidence: "high" as const, source });
const W = 200, H = 400;
const point = (x: number, y: number) => ({ x, y, visibility: 0.9 });
/** A front view: shoulders at y 100, hip joints at y 220, arms hanging at the sides. */
const POSE: PhotoPose = {
  shoulderL: point(140, 100), shoulderR: point(60, 100), elbowL: point(150, 160), elbowR: point(50, 160), wristL: point(152, 215), wristR: point(48, 215),
  hipL: point(125, 220), hipR: point(75, 220), kneeL: point(125, 300), kneeR: point(75, 300), ankleL: point(125, 380), ankleR: point(75, 380),
};
type Paint = (x: number, y: number) => number[] | null;

/** A photo and its clothes mask: `paint` gives each pixel's cloth colour, or null for background. */
function photo(paint: Paint) {
  const data = new Uint8ClampedArray(W * H * 4), isClothes = new Uint8Array(W * H);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const rgb = paint(x, y), at = y * W + x;
    if (rgb) isClothes[at] = 1;
    data.set([...(rgb ?? [240, 240, 240]), 255], at * 4);
  }
  return { pixels: { data, width: W, height: H }, mask: { isClothes, width: W, height: H } };
}
const RED = [170, 30, 40], YELLOW = [240, 200, 40], CREAM = [235, 225, 200];
const isGarment = (x: number, y: number) => y > 60 && y < 390 && x > 35 && x < 165;

describe("a belt's and an edging's colours from the photo's pixels", () => {
  it("finds a yellow sash round a red deel's waist, and none where the sash is red too", () => {
    const belted = photo((x, y) => (!isGarment(x, y) ? null : y > 180 && y < 200 ? YELLOW : RED));
    expect(maskBeltColour(belted.pixels, belted.mask, POSE)).toBe("#f0c828");
    const same = photo((x, y) => (isGarment(x, y) ? RED : null));
    expect(maskBeltColour(same.pixels, same.mask, POSE)).toBeNull();
  });

  it("finds a cream edging seen on the collar and at a sleeve end, but not a colour at the neck alone", () => {
    const isCollar = (x: number, y: number) => y > 70 && y < 85 && x > 80 && x < 120;
    const isCuff = (x: number, y: number) => y > 205 && y < 212 && (x < 60 || x > 140);
    const edged = photo((x, y) => (!isGarment(x, y) ? null : isCollar(x, y) || isCuff(x, y) ? CREAM : RED));
    expect(maskTrimColour(edged.pixels, edged.mask, POSE)).toBe("#ebe1c8");
    const shirt = photo((x, y) => (!isGarment(x, y) ? null : isCollar(x, y) ? CREAM : RED));
    expect(maskTrimColour(shirt.pixels, shirt.mask, POSE)).toBeNull();
  });
});

const DEEL: GarmentSpec = { ...applyGarmentKind(DEFAULT_SPEC, "deel"), style: { ...applyGarmentKind(DEFAULT_SPEC, "deel").style, hasSash: true } };
const READ = { trimColour: seen("contrast" as const), knotButtons: seen("few" as const) };

describe("a deel's trims from a photo, in the studio", () => {
  it("cuts the sash from the belt's colour and the edging strips from the edging's, plain on a printed deel", () => {
    const spec = withPhotoTrims(DEEL, READ, { beltHex: "#f0c828", trimHex: "#ebe1c8" });
    expect(spec.prints?.pieces).toEqual({
      sash: { hex: "#f0c828", print: "plain" }, deelCollarEdging: { hex: "#ebe1c8", print: "plain" }, deelOpeningEdging: { hex: "#ebe1c8", print: "plain" },
      deelHemEdging: { hex: "#ebe1c8", print: "plain" }, deelSleeveEdging: { hex: "#ebe1c8", print: "plain" },
    });
    expect(specSchema.safeParse(spec).success).toBe(true);
  });

  it("leaves the edging in the deel's own colour unless the reader saw a contrast and the pixels found it", () => {
    expect(withPhotoTrims(DEEL, { ...READ, trimColour: seen("none" as const) }, { trimHex: "#ebe1c8" }).prints).toBeUndefined();
    expect(withPhotoTrims(DEEL, READ, { trimHex: null }).prints).toBeUndefined();
  });

  it("drafts no knot buttons only when the reader plainly saw none; their places stay the drafted ones", () => {
    const ids = (spec: GarmentSpec) => draftPattern(spec).pieces.map(({ id }) => id);
    expect(ids(withPhotoTrims(DEEL, READ, null))).toContain("deelButtonStrip");
    const knotless = withPhotoTrims(DEEL, { ...READ, knotButtons: seen("none" as const) }, null);
    expect(ids(knotless)).not.toContain("deelButtonStrip");
    expect(draftPattern(knotless).pieces.find(({ id }) => id === "deelBody")?.guides ?? []).toEqual([]);
    expect(withPhotoTrims(DEEL, { ...READ, knotButtons: seen("none" as const, "guessed") }, null).style.deelButtons).toBeUndefined();
  });

  it("opens the studio link with the same trims", () => {
    const spec = withPhotoTrims(DEEL, { ...READ, knotButtons: seen("none" as const) }, { beltHex: "#f0c828", trimHex: "#ebe1c8" });
    const params = Object.fromEntries(new URL(studioSpecHref(spec), "http://uran.local").searchParams);
    const opened = readSpecParams(params);
    expect(opened?.style.deelButtons).toBe("none");
    expect(opened?.prints?.pieces).toEqual(spec.prints?.pieces);
  });

  it("asks about the edging and the buttons on a deel's review card, and a reader that left them out reads none", () => {
    const parsed = teePhotoReadingSchema.shape.trimColour.parse(undefined);
    expect(parsed).toEqual({ value: "none", confidence: "low", source: "guessed" });
    const reading = { trimColour: seen("contrast"), knotButtons: seen("several"), cuff: seen("plain") } as Partial<TeePhotoReading>;
    const base = { garment: "deel", fit: seen("regular"), print: seen("plain"), fabric: seen("wool"), lengthClass: seen("long"), sleeve: seen("long"), beltWidth: seen("wide"), details: ["belt"] };
    const fields = photoReview({ ...base, ...reading } as TeePhotoReading, "deel", null).items.map(({ field }) => field);
    expect(fields).toEqual(expect.arrayContaining(["trim", "buttons"]));
  });
});
