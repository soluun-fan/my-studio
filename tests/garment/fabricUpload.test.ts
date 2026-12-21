import { describe, expect, it } from "vitest";
import { reliefOfPixels } from "@/app/(main)/studio/_features/reliefOfPixels";
import { fabricLooksSchema } from "@/lib/cloth/fabricLooksSchema";

/** RGBA pixels of the given grey levels. */
const greys = (levels: number[]) => Uint8ClampedArray.from(levels.flatMap((level) => [level, level, level, 255]));
const IMAGE = "data:image/jpeg;base64,/9j/4AAQSkZJRgABAQ==";

describe("F2 uploaded fabric texture (2026-12-17)", () => {
  it("relief rises with the picture's light, stretched over the whole range, grey and opaque", () => {
    const levels = Array.from({ length: 100 }, (_, k) => 60 + k);
    const relief = reliefOfPixels(greys(levels));
    const heights = Array.from({ length: 100 }, (_, k) => relief[k * 4]);
    for (let k = 1; k < 100; k++) expect(heights[k]).toBeGreaterThanOrEqual(heights[k - 1]);
    expect(heights[0]).toBe(0);
    expect(heights[99]).toBe(255);
    for (let k = 0; k < 100; k++) {
      expect(relief[k * 4 + 1]).toBe(heights[k]);
      expect(relief[k * 4 + 3]).toBe(255);
    }
  });

  it("green reads lighter than blue, a picture of one tone stays flat, and a few specks do not set the range", () => {
    const coloured = reliefOfPixels(Uint8ClampedArray.from([0, 200, 0, 255, 0, 0, 200, 255]));
    expect(coloured[0]).toBeGreaterThan(coloured[4]);
    expect(Array.from(reliefOfPixels(greys([90, 90, 90]))).filter((_, i) => i % 4 === 0)).toEqual([128, 128, 128]);
    // One white speck among a hundred mid greys from 100 to 150: the greys still reach the top.
    const specked = reliefOfPixels(greys([...Array.from({ length: 100 }, (_, k) => 100 + k / 2), 255]));
    expect(specked[99 * 4]).toBe(255);
  });

  it("a saved look keeps its picture, repeat and relief, and refuses what is not a picture or out of range", () => {
    const upload = { image: IMAGE, widthMm: 150, hasRelief: true };
    expect(fabricLooksSchema.safeParse({ jersey: { relief: 1.2, upload } }).success).toBe(true);
    expect(fabricLooksSchema.safeParse({ jersey: { relief: 1.2 } }).success).toBe(true);
    expect(fabricLooksSchema.safeParse({ jersey: { upload: { ...upload, image: "data:text/html;base64,PGI+" } } }).success).toBe(false);
    expect(fabricLooksSchema.safeParse({ jersey: { upload: { ...upload, image: "https://example.com/a.jpg" } } }).success).toBe(false);
    expect(fabricLooksSchema.safeParse({ jersey: { upload: { ...upload, widthMm: 5 } } }).success).toBe(false);
    expect(fabricLooksSchema.safeParse({ jersey: { upload: { ...upload, extra: 1 } } }).success).toBe(false);
  });
});
