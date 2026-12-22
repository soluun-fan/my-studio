import { describe, expect, it } from "vitest";
import { printShareAt } from "@/app/(main)/studio/_features/printShareAt";
import { FABRIC_PRINTS } from "@/lib/cloth/fabricPrints";
import { FABRIC_TILE_MM } from "@/lib/constants";
import { KHEE_DRAWINGS } from "@/lib/prints/kheeDrawings";
import { kheeShareAt } from "@/lib/prints/kheeShareAt";
import { PRINT_REPEATS } from "@/lib/prints/printRepeats";
import { printTileSvg } from "@/lib/prints/printTileSvg";
import type { KheeId } from "@/types/prints";

const KHEE = ["olzii", "khas", "oroolt", "tumenNaslan"] as const satisfies readonly KheeId[];
/** Share of the tile an ornament covers, sampled on a 1 mm grid. */
const coverage = (khee: KheeId) => {
  let sum = 0;
  for (let u = 0.5; u < FABRIC_TILE_MM; u++) for (let v = 0.5; v < FABRIC_TILE_MM; v++) sum += kheeShareAt(khee, u, v);
  return sum / FABRIC_TILE_MM ** 2;
};

describe("хээ prints (D-72)", () => {
  it("every хээ tile divides the fabric tile, so the cloth repeats seamlessly", () => {
    for (const khee of KHEE) expect(FABRIC_TILE_MM % KHEE_DRAWINGS[khee].tileMm).toBe(0);
  });
  it("each хээ covers part of the cloth, neither nothing nor all of it", () => {
    for (const khee of KHEE) {
      const share = coverage(khee);
      expect(share, khee).toBeGreaterThan(0.06);
      expect(share, khee).toBeLessThan(0.5);
    }
  });
  it("the cloth repeats: a point and the same point a tile on read the same", () => {
    for (const khee of KHEE) for (const [u, v] of [[3.3, 7.1], [20.2, 41.9], [33.3, 12.5]]) {
      expect(kheeShareAt(khee, u + FABRIC_TILE_MM, v - FABRIC_TILE_MM)).toBeCloseTo(kheeShareAt(khee, u, v), 6);
    }
  });
  it("өлзий is symmetric about the tile's middle, where its mirror line lies", () => {
    let off = 0;
    for (let u = 1; u < 32; u += 1.7) for (let v = 1; v < 64; v += 1.3) off += Math.abs(kheeShareAt("olzii", 32 + u, v) - kheeShareAt("olzii", 32 - u, v));
    expect(off / (19 * 50)).toBeLessThan(0.08);
  });
  it("the cloth texture draws every хээ print through printShareAt", () => {
    for (const print of KHEE) expect(printShareAt(print, 10, 10)).toBe(kheeShareAt(print, 10, 10));
  });
  it("every print has a repeat, and a vector tile in its colours", () => {
    for (const print of FABRIC_PRINTS) {
      expect(PRINT_REPEATS[print]).toBeDefined();
      const svg = printTileSvg({ hex: "#ffffff", print, printHex: "#aa0000" });
      expect(svg.startsWith("<svg")).toBe(true);
      if (print !== "plain") expect(svg).toContain("#aa0000");
    }
  });
});
