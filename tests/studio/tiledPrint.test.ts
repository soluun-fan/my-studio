import { describe, expect, it } from "vitest";
import { buildTiledPrintHtml } from "@/app/(main)/studio/_features/buildTiledPrintHtml";
import { patternText } from "@/lib/i18n/en/patternText";

const pagesOf = (html: string) => [...html.matchAll(/<section class="page">\s*<svg class="tile" viewBox="([-\d.]+) ([-\d.]+)/g)].map(([, x, y]) => ({ x: Number(x), y: Number(y) }));
const tagsOf = (html: string) => [...html.matchAll(/<div class="tag">([A-Z]\d+) ·/g)].map(([, name]) => name);
const cellsOf = (html: string) => [...html.matchAll(/<td>([^<]*)<\/td>/g)].map(([, name]) => name);

// Seamstress review (2026-12-21): the print tiled only the drafted area and printed every tile, blank or not.
describe("the A4 tiled print", () => {
  const sheet = { minX: 0, minY: 0, width: 128, height: 92 };

  it("prints only the tiles a piece touches, keeping the full grid's names and leaving the rest blank on the map", () => {
    const html = buildTiledPrintHtml("", sheet, [{ minX: 2, minY: 2, width: 10, height: 10 }], patternText.print);
    expect(tagsOf(html)).toEqual(["A1"]);
    const cells = cellsOf(html);
    expect(cells.length).toBe(8 * 4);
    expect(cells.filter(Boolean)).toEqual(["A1"]);
  });

  it("a piece across tiles prints each tile it touches, named by its place on the grid", () => {
    const html = buildTiledPrintHtml("", sheet, [{ minX: 15, minY: 2, width: 10, height: 10 }], patternText.print);
    expect(tagsOf(html)).toEqual(["A1", "B1"]);
  });

  it("tiles the whole sheet the 2D window shows, so a piece moved left of the drafted area is printed", () => {
    const moved = { minX: -40, minY: -5, width: 168, height: 97 };
    const html = buildTiledPrintHtml("", moved, [{ minX: -38, minY: -3, width: 10, height: 10 }], patternText.print);
    const [first] = pagesOf(html);
    expect(first.x).toBeCloseTo(-40);
    expect(first.y).toBeCloseTo(-5);
    expect(tagsOf(html)).toEqual(["A1"]);
  });

  it("with every tile touched prints them all, as before", () => {
    const html = buildTiledPrintHtml("", sheet, [sheet], patternText.print);
    expect(pagesOf(html).length).toBe(32);
  });
});
