import { describe, expect, it } from "vitest";
import { DEFAULT_SPEC } from "@/lib/constants";
import { patternDxf } from "@/lib/dxf/patternDxf";
import { readPatternDxf } from "@/lib/dxf/readPatternDxf";
import { draftPattern } from "@/lib/pattern/draftPattern";
import type { GarmentKind, Point } from "@/types/pattern";

const near = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y);

describe("pattern DXF (AAMA / ASTM D6673)", () => {
  for (const kind of ["tee", "dress", "skirt", "pants"] as GarmentKind[]) {
    it(`gives back every ${kind} piece it wrote: boundary, sew line, grain, notches, fold, quantity`, () => {
      const pattern = draftPattern({ ...DEFAULT_SPEC, kind });
      const file = patternDxf(pattern, `uran ${kind}`, new Date("2026-12-15"));
      const { pieces, units } = readPatternDxf(file);
      expect(units).toBe("metric");
      expect(pieces.map((p) => p.name)).toEqual(pattern.pieces.map((p) => p.id));
      pattern.pieces.forEach((drafted, k) => {
        const read = pieces[k];
        expect(read.quantity).toBe(drafted.cut === "pair" ? 2 : 1);
        expect(read.cut.length).toBe(drafted.cutPoints.length);
        read.cut.forEach((p, j) => expect(near(p, drafted.cutPoints[j])).toBeLessThan(0.001));
        expect(read.seam?.length).toBeGreaterThanOrEqual(3);
        expect(near(read.grain![0], drafted.grainline.from)).toBeLessThan(0.001);
        expect(near(read.grain![1], drafted.grainline.to)).toBeLessThan(0.001);
        expect(read.notches.length).toBe(drafted.notches.reduce((n, notch) => n + notch.count, 0));
        expect(Boolean(read.mirror)).toBe(drafted.outline.some((s) => s.onFold));
      });
    });
  }

  it("puts each notch on the cut line, 6 mm deep, square into the piece", () => {
    const pattern = draftPattern(DEFAULT_SPEC);
    const file = patternDxf(pattern, "tee");
    const back = readPatternDxf(file).pieces;
    pattern.pieces.forEach((piece, k) => {
      for (const notch of back[k].notches) {
        const onCut = Math.min(...piece.cutPoints.map((a, j) => {
          const b = piece.cutPoints[(j + 1) % piece.cutPoints.length], ex = b.x - a.x, ey = b.y - a.y;
          const t = Math.max(0, Math.min(1, ((notch.x - a.x) * ex + (notch.y - a.y) * ey) / (ex * ex + ey * ey || 1)));
          return Math.hypot(notch.x - a.x - ex * t, notch.y - a.y - ey * t);
        }));
        expect(onCut).toBeLessThan(0.01);
      }
    });
    const slits = [...file.matchAll(/LINE\n8\n4\n10\n(\S+)\n20\n(\S+)\n30\n\S+\n11\n(\S+)\n21\n(\S+)/g)];
    expect(slits.length).toBeGreaterThan(0);
    for (const [, x1, y1, x2, y2] of slits) expect(Math.hypot(+x2 - +x1, +y2 - +y1)).toBeCloseTo(6, 2);
  });

  it("is a well-formed ASCII DXF in millimetres with every piece placed", () => {
    const pattern = draftPattern(DEFAULT_SPEC);
    const file = patternDxf(pattern, "tee");
    const lines = file.trimEnd().split("\n");
    expect(lines.length % 2).toBe(0);
    expect(file).toContain("$INSUNITS\n70\n4");
    expect(file.trimEnd().endsWith("0\nEOF")).toBe(true);
    for (const section of ["HEADER", "TABLES", "BLOCKS", "ENTITIES"]) expect(file).toContain(`2\n${section}`);
    expect(file.match(/\nINSERT\n/g)?.length).toBe(pattern.pieces.length);
    expect(file).toContain("Units: METRIC");
  });

  it("reads another CAD's file: inches, LWPOLYLINE, notch points, no blocks", () => {
    const file = [
      "0", "SECTION", "2", "ENTITIES",
      "0", "TEXT", "8", "1", "10", "0", "20", "0", "30", "0", "40", "0.2", "1", "Units: ENGLISH",
      "0", "LWPOLYLINE", "8", "1", "90", "4", "70", "1", "10", "0", "20", "0", "10", "10", "20", "0", "10", "10", "20", "5", "10", "0", "20", "5",
      "0", "POINT", "8", "4", "10", "5", "20", "0", "30", "0",
      "0", "ENDSEC", "0", "EOF",
    ].join("\n");
    const { pieces, units } = readPatternDxf(file);
    expect(units).toBe("english");
    expect(pieces).toHaveLength(1);
    expect(pieces[0].cut[2].x).toBeCloseTo(25.4, 6);
    expect(pieces[0].cut[2].y).toBeCloseTo(-12.7, 6);
    expect(pieces[0].notches[0].x).toBeCloseTo(12.7, 6);
    expect(pieces[0].quantity).toBe(1);
  });
});
