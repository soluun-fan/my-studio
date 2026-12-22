import { describe, expect, it, vi } from "vitest";
import { printShareAt } from "@/app/(main)/studio/_features/printShareAt";
import { FABRIC_PRINTS } from "@/lib/cloth/fabricPrints";
import { readingToLook } from "@/lib/cloth/readingToLook";
import { FABRIC_TILE_MM } from "@/lib/constants";
import { isOverlayPrint } from "@/lib/prints/isOverlayPrint";
import { KHEE_DRAWINGS } from "@/lib/prints/kheeDrawings";
import { motifSvg } from "@/lib/prints/motifSvg";
import { printPictureUrl } from "@/lib/prints/printPictureUrl";
import { PRINT_REPEATS } from "@/lib/prints/printRepeats";
import { printTileSvg } from "@/lib/prints/printTileSvg";
import type { TeePhotoReading } from "@/types/ai";
import type { FabricPrint } from "@/types/fabric";

vi.mock("server-only", () => ({}));

const FIGURED = ["floral", "paisley", "roundel", "cloud"] as const satisfies readonly FabricPrint[];
const seen = <Value>(value: Value, confidence: "high" | "low" = "high") => ({ value, confidence, source: "detected" as const });
const reading = (print: TeePhotoReading["print"]["value"], confidence: "high" | "low" = "high"): TeePhotoReading => ({
  garment: "dress", fit: seen("regular"), neckline: seen("crew"), skirtShape: seen("flared"), sleeveStyle: seen("setIn"), sleeve: seen("short"), bodyLength: seen("regular"),
  collar: seen("none"), deelCollar: seen("stand"), deelSleeveEnd: seen("plain"), deelOpening: seen("right"), lengthClass: seen("medium"), fabric: seen("poplin"), hemShape: seen("straight"),
  beltWidth: seen("narrow"), trimColour: seen("none"), knotButtons: seen("none"), cuff: seen("plain"), trimWidth: seen("line"), sashPattern: seen("plain"), beltKind: seen("sash"), sideSlits: seen("none"), legShape: seen("straight"), clothKind: seen("woven"),
  clothWeight: seen("light"), clothDrape: seen("soft"), clothSheen: seen("matt"), clothStretch: seen("none"), clothSurface: seen("smooth"), print: seen(print, confidence),
  garmentBox: { left: 200, top: 150, right: 800, bottom: 950 }, details: [],
});
const PRINTED = { plain: "#f2efe6", ground: "#f2efe6", figure: "#1c1c1c", isPrinted: true, accent: null };
const TONE_ON_TONE = { plain: "#c8606e", ground: "#c8606e", figure: "#d27884", isPrinted: true, accent: null };

describe("figured prints at their real size (D-79)", () => {
  it("draws each on its own repeat, larger than the yarn texture's tile, in the print colour", () => {
    for (const print of FIGURED) {
      const svg = printTileSvg({ hex: "#ffffff", print, printHex: "#aa0000" }), tile = PRINT_REPEATS[print].u;
      expect(tile).toBeGreaterThan(FABRIC_TILE_MM);
      expect(PRINT_REPEATS[print].v).toBe(tile);
      expect(svg).toContain(`viewBox="0 0 ${tile} ${tile}"`);
      expect(svg).toContain("#aa0000");
      expect(svg).toContain(`<rect width="${tile}" height="${tile}" fill="#ffffff"/>`);
    }
  });

  it("a floral's flowers are 8–12 cm across, as printed florals are in the photos (the brocade's were 4 cm)", () => {
    const svg = printTileSvg({ hex: "#ffffff", print: "floral", printHex: "#aa0000" });
    const points = [...svg.matchAll(/<polygon points="([^"]+)" fill="#aa0000"/g)].map((match) => match[1].split(" ").map((pair) => Number(pair.split(",")[0])));
    const widths = points.map((xs) => Math.max(...xs) - Math.min(...xs));
    expect(widths.length).toBeGreaterThan(0);
    for (const width of widths.slice(0, 2)) expect(width).toBeGreaterThan(40);
    expect(Math.max(...widths)).toBeGreaterThanOrEqual(55);
  });

  it("the 3D cloth's picture leaves the ground clear, and the yarn texture draws no figure under it", () => {
    for (const print of FIGURED) {
      expect(isOverlayPrint(print)).toBe(true);
      expect(printTileSvg({ hex: "#ffffff", print, printHex: "#aa0000" }, false)).not.toMatch(/<rect width="\d+" height="\d+" fill=/);
      for (let k = 0; k < 50; k++) expect(printShareAt(print, k * 3.1, k * 1.7)).toBe(0);
      expect(printPictureUrl({ overlay: { hex: "#ffffff", print, printHex: "#aa0000" } }).startsWith("data:image/svg+xml")).toBe(true);
    }
    expect(FABRIC_PRINTS.filter(isOverlayPrint).sort()).toEqual([...FIGURED, "photo"].sort());
  });

  it("each figure is repeated a tile away on every side, so the repeat runs on without a break", () => {
    for (const print of FIGURED) {
      const svg = printTileSvg({ hex: "#ffffff", print, printHex: "#aa0000" }, false), tile = PRINT_REPEATS[print].u;
      expect(svg).toContain(`translate(${-tile} ${-tile})`);
      expect(svg).toContain(`translate(${tile} ${tile})`);
    }
  });

  it("the roundel is our own drawing: rings and beads round the өлзий knot, inside its tile", () => {
    const { tileMm, strokes } = KHEE_DRAWINGS.roundel;
    expect(tileMm).toBe(FABRIC_TILE_MM);
    expect(strokes.length).toBeGreaterThan(KHEE_DRAWINGS.olzii.strokes.length);
    for (const { points } of strokes) for (const { x, y } of points) expect(Math.hypot(x - tileMm / 2, y - tileMm / 2)).toBeLessThanOrEqual(tileMm / 2);
    expect(motifSvg("roundel", "#d4a017")).toContain("#d4a017");
  });
});

describe("a photo's figured print read for the 3D cloth (D-79)", () => {
  it("keeps the reader's floral, paisley, roundels and clouds when the pixels show a second colour", () => {
    for (const print of FIGURED) expect(readingToLook(reading(print), PRINTED)).toMatchObject({ print, fabricHex: PRINTED.ground, printHex: PRINTED.figure });
  });

  it("makes them brocade when the figure is only a shade of the ground (woven tone-on-tone) or the pixels see no print", () => {
    for (const print of FIGURED) {
      expect(readingToLook(reading(print), TONE_ON_TONE).print).toBe("brocade");
      expect(readingToLook(reading(print), { ...PRINTED, isPrinted: false }).print).toBe("brocade");
    }
  });

  it("keeps a print only the photo can show, unless the reader was unsure and the pixels saw none", () => {
    expect(readingToLook(reading("photo"), PRINTED).print).toBe("photo");
    expect(readingToLook(reading("photo", "low"), { ...PRINTED, isPrinted: false }).print).toBe("plain");
  });
});
