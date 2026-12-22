import { describe, expect, it, vi } from "vitest";
import { drawFabric } from "@/app/(main)/studio/_features/drawFabric";
import { PHOTO_PARTS } from "@/lib/ai/photoParts";
import { TEE_PHOTO_PROMPT } from "@/lib/ai/teePhotoPrompt";
import { teePhotoReadingSchema } from "@/lib/ai/schema/teePhotoReadingSchema";
import { isToneOnTone } from "@/lib/cloth/isToneOnTone";
import { readingToLook } from "@/lib/cloth/readingToLook";
import { FABRIC_TEXTURE_PX, FABRIC_TILE_MM } from "@/lib/constants";
import { brocadeFigureHex } from "@/lib/prints/brocadeFigureHex";
import { brocadeShareAt } from "@/lib/prints/brocadeShareAt";
import { printTileSvg } from "@/lib/prints/printTileSvg";
import type { TeePhotoReading } from "@/types/ai";

vi.mock("server-only", () => ({}));

const seen = <Value>(value: Value) => ({ value, confidence: "high" as const, source: "detected" as const });
const PINK = "#c8606e";
const READING: TeePhotoReading = {
  garment: "deel", fit: seen("regular"), neckline: seen("crew"), skirtShape: seen("straight"), sleeveStyle: seen("setIn"), sleeve: seen("long"), bodyLength: seen("regular"),
  collar: seen("none"), deelCollar: seen("stand"), deelSleeveEnd: seen("plain"), deelOpening: seen("right"), lengthClass: seen("long"), fabric: seen("satin"), hemShape: seen("straight"), beltWidth: seen("wide"), trimColour: seen("none"), knotButtons: seen("none"), cuff: seen("plain"), trimWidth: seen("line"), sashPattern: seen("plain"), beltKind: seen("sash"), sideSlits: seen("none"), legShape: seen("straight"), clothKind: seen("woven"), clothWeight: seen("medium"), clothDrape: seen("fluid"), clothSheen: seen("glossy"), clothStretch: seen("none"), clothSurface: seen("smooth"), print: seen("brocade"), garmentBox: { left: 200, top: 150, right: 800, bottom: 950 }, details: [],
};
const toneOnTone = { plain: PINK, ground: PINK, figure: "#d27884", isPrinted: true, accent: null };

describe("brocade: a pattern woven tone-on-tone (owner, 2026-12-23)", () => {
  it("the reader may answer brocade, told apart from a printed motif such as the meander", () => {
    expect(teePhotoReadingSchema.safeParse(READING).success).toBe(true);
    const print = PHOTO_PARTS.find(({ field }) => field === "print");
    expect(print?.choices.find(({ value }) => value === "brocade")?.look).toMatch(/same or nearly the same colour/);
    expect(print?.choices.find(({ value }) => value === "meander")?.look).toMatch(/never a figure in the ground's own colour/);
    expect(TEE_PHOTO_PROMPT).toContain('"brocade"');
    expect(TEE_PHOTO_PROMPT).toContain("торго");
  });

  it("a brocade reading is the ground colour with its figure a shade lighter, never a contrasting print", () => {
    const look = readingToLook(READING, { ...toneOnTone, figure: "#f0f0f0", isPrinted: false });
    expect(look).toMatchObject({ print: "brocade", fabricHex: PINK, printHex: brocadeFigureHex(PINK) });
  });

  it("a figure the AI called meander in the ground's own colour, or one the pixels could not see, is brocade", () => {
    expect(readingToLook({ ...READING, print: seen("meander") }, toneOnTone).print).toBe("brocade");
    expect(readingToLook({ ...READING, print: seen("meander") }, { ...toneOnTone, figure: "#ffffff", isPrinted: false }).print).toBe("brocade");
    expect(readingToLook({ ...READING, print: seen("meander") }, { ...toneOnTone, figure: "#ffffff" }).print).toBe("meander");
    // The owner's photo (2026-12-23), measured as the browser does: the old reader said meander, the pixels a lighter pink.
    const owners = { plain: "#b05b6c", ground: "#ac5666", figure: "#cc8c9a", isPrinted: true, accent: null };
    expect(readingToLook({ ...READING, print: seen("meander") }, owners)).toMatchObject({ print: "brocade", fabricHex: "#b05b6c" });
  });

  it("tone-on-tone is a shade of the ground's own hue, never a second colour", () => {
    expect(isToneOnTone("#ac5666", "#cc8c9a")).toBe(true);
    expect(isToneOnTone("#203060", "#e0c020")).toBe(false);
    expect(isToneOnTone("#c8606e", "#f4eef0")).toBe(false);
    expect(isToneOnTone("#808080", "#888888")).toBe(true);
  });

  it("the figure colour is the ground a little lighter", () => {
    expect(brocadeFigureHex("#000000")).toBe("#383838");
    expect(brocadeFigureHex("#ffffff")).toBe("#ffffff");
  });

  it("a flower, leaves and a cloud cover part of the tile, and the repeat wraps without a break", () => {
    let covered = 0;
    for (let u = 0.25; u < FABRIC_TILE_MM; u += 0.5) for (let v = 0.25; v < FABRIC_TILE_MM; v += 0.5) covered += brocadeShareAt(u, v);
    const share = covered / (128 * 128);
    expect(share).toBeGreaterThan(0.15);
    expect(share).toBeLessThan(0.5);
    for (let k = 0; k < 64; k++) expect(brocadeShareAt(k, 0.001)).toBeCloseTo(brocadeShareAt(k, FABRIC_TILE_MM - 0.001), 1);
    for (let k = 0; k < 64; k++) expect(brocadeShareAt(0.001, k)).toBeCloseTo(brocadeShareAt(FABRIC_TILE_MM - 0.001, k), 1);
  });

  it("the woven figure shows by sheen: rougher and only part way to the figure colour", () => {
    const pixels = drawFabric("satin", { hex: PINK, print: "brocade", printHex: "#ffffff" });
    const mmPerPixel = FABRIC_TILE_MM / FABRIC_TEXTURE_PX, sums = { figure: [0, 0, 0], ground: [0, 0, 0] };
    for (let pixel = 0; pixel < FABRIC_TEXTURE_PX * FABRIC_TEXTURE_PX; pixel += 7) {
      const share = brocadeShareAt(((pixel % FABRIC_TEXTURE_PX) + 0.5) * mmPerPixel, (Math.floor(pixel / FABRIC_TEXTURE_PX) + 0.5) * mmPerPixel);
      if (share !== 0 && share !== 1) continue;
      const sum = share ? sums.figure : sums.ground;
      sum[0] += pixels.roughness[pixel * 4]; sum[1] += pixels.color[pixel * 4 + 1]; sum[2]++;
    }
    const [figureRough, figureGreen] = sums.figure.map((value) => value / sums.figure[2]), [groundRough, groundGreen] = sums.ground.map((value) => value / sums.ground[2]);
    expect(figureRough - groundRough).toBeGreaterThan(40);
    // Lighter than the ground, but well short of the white figure colour.
    expect(figureGreen).toBeGreaterThan(groundGreen + 20);
    expect(figureGreen).toBeLessThan(groundGreen + (255 - groundGreen) * 0.6);
  }, 30_000);

  it("its swatch shows the figure in the print colour over the ground", () => {
    const svg = printTileSvg({ hex: PINK, print: "brocade", printHex: "#d27884" });
    expect(svg).toContain("#d27884");
    expect(svg).toContain("polygon");
  });
});
