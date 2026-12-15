import { readFileSync } from "node:fs";
import { gunzipSync } from "node:zlib";
import { describe, expect, it } from "vitest";
import { accentPieces } from "@/lib/cloth/accentPieces";
import { photoPalette } from "@/lib/photo/photoPalette";
import type { Pixels } from "@/types/photo";

const WIDTH = 120, HEIGHT = 160;
const BACKGROUND = [235, 235, 232], NAVY = [25, 35, 90], RED = [200, 30, 40], BLACK = [20, 20, 22], YELLOW = [230, 200, 40], SKIN = [222, 172, 140];
/** The tee's box in thousandths of the photo: sleeves from x 10 to 110, shoulders at y 30, hem at y 150. */
const BOX = { left: 83, top: 187, right: 917, bottom: 938 };

type Part = "body" | "sleeve" | "neckband" | "arm";
/** Which part of a tee lies under a pixel, or none (background). */
function partAt(x: number, y: number): Part | null {
  if (y >= 30 && y < 36 && x >= 45 && x < 75) return "neckband";
  if (y >= 30 && y < 150 && x >= 30 && x < 90) return "body";
  if (y >= 30 && y < 70 && ((x >= 10 && x < 30) || (x >= 90 && x < 110))) return "sleeve";
  if (y >= 70 && y < 120 && ((x >= 13 && x < 27) || (x >= 93 && x < 107))) return "arm";
  return null;
}

/** A photo of a tee on a plain background, coloured by `paint`, with soft vertical folds shading the cloth (not the skin). */
function photo(paint: (part: Part, x: number, y: number) => number[]): Pixels {
  const data = new Uint8ClampedArray(WIDTH * HEIGHT * 4);
  for (let y = 0; y < HEIGHT; y++) for (let x = 0; x < WIDTH; x++) {
    const part = partAt(x, y), shade = part && part !== "arm" ? 0.95 + 0.2 * Math.sin(x / 5) : 1;
    const rgb = part ? paint(part, x, y) : BACKGROUND;
    data.set([...rgb.map((value) => value * shade), 255], (y * WIDTH + x) * 4);
  }
  return { data, width: WIDTH, height: HEIGHT };
}

const near = (hex: string, [red, green, blue]: number[]) => {
  const [r, g, b] = [1, 3, 5].map((at) => parseInt(hex.slice(at, at + 2), 16));
  return Math.hypot(r - red, g - green, b - blue) < 40;
};

describe("photoPalette: plain or printed, and a second colour, from the pixels", () => {
  it("a plain tee in folds is plain with no second colour", () => {
    expect(photoPalette(photo(() => NAVY), BOX)).toEqual({ isPrinted: false, accent: null });
  });

  it("bare arms below short sleeves are skin, not a second colour", () => {
    expect(photoPalette(photo((part) => (part === "arm" ? SKIN : NAVY)), BOX)).toEqual({ isPrinted: false, accent: null });
  });

  it("a contrast neckband is a second colour round the neck", () => {
    const { isPrinted, accent } = photoPalette(photo((part) => (part === "neckband" ? RED : NAVY)), BOX);
    expect(isPrinted).toBe(false);
    expect(accent?.at).toBe("neck");
    expect(near(accent!.hex, RED)).toBe(true);
  });

  it("contrast sleeves are a second colour on the sleeves", () => {
    const { accent } = photoPalette(photo((part) => (part === "sleeve" ? BLACK : part === "arm" ? SKIN : RED)), BOX);
    expect(accent?.at).toBe("sleeves");
    expect(near(accent!.hex, BLACK)).toBe(true);
  });

  it("stripes and checks are a print, with no second colour", () => {
    expect(photoPalette(photo((_, __, y) => (Math.floor(y / 4) % 2 ? YELLOW : NAVY)), BOX)).toEqual({ isPrinted: true, accent: null });
    const gingham = (_: Part, x: number, y: number) => (Math.floor(x / 5) % 2 && Math.floor(y / 5) % 2 ? NAVY : YELLOW);
    expect(photoPalette(photo(gingham), BOX).isPrinted).toBe(true);
  });

  it("deep shadows in folds (under the arms, inside the cuffs) of a real render are not a second colour", () => {
    const tees = { "oversized-long-sleeve": { left: 180, top: 110, right: 820, bottom: 560 }, "slim-v-neck": { left: 220, top: 120, right: 780, bottom: 520 } };
    for (const [name, box] of Object.entries(tees)) {
      // Raw RGBA of public/models/<name>.jpg at 180 × 240 px, gzipped.
      const data = new Uint8ClampedArray(gunzipSync(readFileSync(`tests/photo/fixtures/${name}-180x240.rgba.gz`)));
      expect(photoPalette({ data, width: 180, height: 240 }, box)).toEqual({ isPrinted: false, accent: null });
    }
  });

  it("a box too small to read gives plain", () => {
    expect(photoPalette(photo(() => NAVY), { left: 500, top: 500, right: 510, bottom: 510 })).toEqual({ isPrinted: false, accent: null });
  });
});

describe("accentPieces: which pieces take the second colour", () => {
  it("names only pieces the garment has", () => {
    expect(accentPieces("neck", ["front", "back", "sleeve", "neckband"])).toEqual(["neckband"]);
    expect(accentPieces("sleeves", ["front", "back", "sleeve", "neckband"])).toEqual(["sleeve"]);
    expect(accentPieces("sleeves", ["front", "back"])).toEqual([]);
    expect(accentPieces("waist", ["skirtFront", "skirtBack", "waistband"])).toEqual(["waistband"]);
    expect(accentPieces("body", ["front", "back"])).toEqual([]);
  });
});
