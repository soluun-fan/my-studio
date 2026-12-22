import { describe, expect, it } from "vitest";
import { teePhotoReadingSchema } from "@/lib/ai/schema/teePhotoReadingSchema";
import { readingToLook } from "@/lib/cloth/readingToLook";
import { DEFAULT_SPEC } from "@/lib/constants";
import { readingToSpec } from "@/lib/pattern/readingToSpec";
import { studioSpecHref } from "@/lib/pattern/studioSpecHref";
import { garmentColours } from "@/lib/photo/garmentColours";
import { readLookParams } from "@/app/(main)/studio/_features/readLookParams";
import { readSpecParams } from "@/app/(main)/studio/_features/readSpecParams";
import type { TeePhotoReading } from "@/types/ai";

const seen = <Value>(value: Value) => ({ value, confidence: "high" as const, source: "detected" as const });
const READING: TeePhotoReading = {
  garment: "dress", fit: seen("regular"), neckline: seen("vneck"), skirtShape: seen("straight"), sleeveStyle: seen("setIn"), sleeve: seen("short"), bodyLength: seen("regular"),
  collar: seen("none"), deelCollar: seen("stand"), deelSleeveEnd: seen("plain"), deelOpening: seen("right"), lengthClass: seen("medium"), fabric: seen("silk"), hemShape: seen("straight"), beltWidth: seen("narrow"), trimColour: seen("none"), knotButtons: seen("none"), cuff: seen("plain"), trimWidth: seen("line"), sashPattern: seen("plain"), beltKind: seen("sash"), sideSlits: seen("none"), legShape: seen("straight"), clothKind: seen("woven"), clothWeight: seen("light"), clothDrape: seen("fluid"), clothSheen: seen("soft"), clothStretch: seen("none"), clothSurface: seen("smooth"), print: seen("dots"), garmentBox: { left: 200, top: 150, right: 800, bottom: 950 }, details: [],
};

/** RGBA pixels: `count` of each colour, every one a little lighter or darker as folds make it. */
function pixels(...parts: [number[], number][]) {
  const values: number[] = [];
  for (const [[red, green, blue], count] of parts) for (let k = 0; k < count; k++) {
    const shade = ((k % 9) - 4) * 4;
    values.push(red + shade, green + shade, blue + shade, 255);
  }
  return Uint8ClampedArray.from(values);
}

describe("photo look: fabric and colours from a photo", () => {
  it("the AI's answer must name one of the studio's fabrics and prints, and a box inside the photo", () => {
    expect(teePhotoReadingSchema.safeParse(READING).success).toBe(true);
    expect(teePhotoReadingSchema.safeParse({ ...READING, fabric: seen("cotton") }).success).toBe(false);
    expect(teePhotoReadingSchema.safeParse({ ...READING, garmentBox: { ...READING.garmentBox, right: 1400 } }).success).toBe(false);
  });

  it("plain cloth takes its median colour, which shading on either side hardly moves", () => {
    const colours = garmentColours(pixels([[180, 40, 50], 400], [[120, 20, 30], 60], [[230, 120, 120], 60]));
    expect(colours?.plain).toBe("#b42832");
  });

  it("a print splits into its ground (the larger share) and the figure on it", () => {
    const colours = garmentColours(pixels([[240, 238, 230], 600], [[40, 53, 82], 300]));
    expect(colours?.ground).toBe("#f0eee6");
    expect(colours?.figure).toBe("#283552");
    expect(garmentColours(new Uint8ClampedArray(8))).toBeNull();
  });

  it("a reading and its measured colours become the studio's fabric and dye", () => {
    const colours = { plain: "#808080", ground: "#f0eee6", figure: "#283552", isPrinted: true, accent: null };
    expect(readingToLook(READING, colours)).toEqual({ fabric: "silk", print: "dots", fabricHex: "#f0eee6", printHex: "#283552" });
    expect(readingToLook({ ...READING, print: seen("plain") }, colours)).toEqual({ fabric: "silk", print: "plain", fabricHex: "#808080", printHex: null });
    expect(readingToLook(READING, null)).toEqual({ fabric: "silk", print: "dots", fabricHex: null, printHex: null });
  });

  it("the studio link carries garment, fabric and colours, and the studio reads back the same", () => {
    const spec = readingToSpec(READING, DEFAULT_SPEC);
    const look = readingToLook(READING, { plain: "#808080", ground: "#F0EEE6", figure: "#283552", isPrinted: true, accent: null });
    const params = Object.fromEntries(new URLSearchParams(studioSpecHref(spec, look, true).split("?")[1]));
    expect(params.photo).toBe("1");
    expect(readSpecParams(params)).toEqual(spec);
    expect(readLookParams(params)).toEqual({ ...look, fabricHex: "#f0eee6" });
    expect(readLookParams({ ...params, fabric: "cotton" })).toBeUndefined();
    expect(readLookParams({ ...params, hex: "red" })).toBeUndefined();
  });

  it("a hang the photo showed travels in the link to the Property Editor, inside its range (plan E4)", () => {
    const softSilk = { ...READING, clothDrape: seen("soft" as const) };
    const look = readingToLook(softSilk, null);
    expect(look.fabric).toBe("silk");
    expect(look.tuning).toEqual({ bendingLengthCm: 1.4 });
    const params = Object.fromEntries(new URLSearchParams(studioSpecHref(readingToSpec(READING, DEFAULT_SPEC), look).split("?")[1]));
    expect(readLookParams(params)).toEqual(look);
    expect(readLookParams({ ...params, gsm: "5000", bend: "x" })?.tuning).toBeUndefined();
  });
});

describe("photo look: plain or printed and the second colour", () => {
  const guessed = <Value>(value: Value) => ({ value, confidence: "medium" as const, source: "detected" as const });
  const measured = { plain: "#203060", ground: "#203060", figure: "#e0c020", isPrinted: false, accent: { hex: "#c81e28", at: "neck" as const } };

  it("the pixels settle plain or printed when the AI is not sure, never when it is", () => {
    expect(readingToLook({ ...READING, print: guessed("dots") }, measured).print).toBe("plain");
    expect(readingToLook({ ...READING, print: guessed("plain") }, { ...measured, isPrinted: true }).print).toBe("meander");
    expect(readingToLook(READING, measured).print).toBe("dots");
  });

  it("a plain garment's second colour travels in the studio link and is read back", () => {
    const look = readingToLook({ ...READING, print: guessed("plain") }, measured);
    expect(look.accent).toEqual({ hex: "#c81e28", at: "neck" });
    const params = Object.fromEntries(new URLSearchParams(studioSpecHref(readingToSpec(READING, DEFAULT_SPEC), look).split("?")[1]));
    expect(readLookParams(params)).toEqual(look);
    expect(readLookParams({ ...params, accentAt: "pocket" })).toBeUndefined();
    expect(readingToLook(READING, measured).accent).toBeUndefined();
  });
});
