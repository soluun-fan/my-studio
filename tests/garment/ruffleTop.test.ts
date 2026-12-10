import { describe, expect, it } from "vitest";
import { DEFAULT_SPEC } from "@/lib/constants";
import { drapedParts } from "@/lib/garment/drapedParts";
import { settleGarment } from "@/lib/garment/settleGarment";
import { sewnGarmentOf } from "@/lib/garment/sewnGarmentOf";
import { wearerOf } from "@/lib/garment/wearerOf";
import type { DrapeRequest } from "@/types/drape";

const REQUEST: DrapeRequest = {
  spec: DEFAULT_SPEC, fabric: "poplin", construction: "ruffle",
  mannequin: { kind: "body", gender: "female", display: "full", pose: "relaxed" },
};

describe("the ruffle top construction study", () => {
  it("sews real panels, internal darts, sleeves and a separate gathered strip, then sends their flat and finished shapes", () => {
    const sewn = sewnGarmentOf(REQUEST.spec, wearerOf(REQUEST.spec, REQUEST.mannequin), REQUEST.construction);
    expect(sewn.design.pieces.map((piece) => piece.key)).toEqual(["front", "back", "sleeveLeft", "sleeveRight", "waistband", "ruffle"]);
    expect(sewn.design.pieces.flatMap((piece) => piece.darts ?? [])).toHaveLength(4);
    const frontTop = sewn.design.pieces[0].edges.find((edge) => edge.name === "neck")!;
    expect(frontTop.points[1].x - frontTop.points[0].x).toBeCloseTo(REQUEST.spec.measurements.chest / 200 + 0.02, 8);
    const open = Array.from(sewn.cut.threads.a, (from, i) => Math.hypot(...[0, 1, 2].map((axis) => sewn.loose[from * 3 + axis] - sewn.loose[sewn.cut.threads.b[i] * 3 + axis])));
    expect(Math.max(...open)).toBeLessThan(0.012);
    const { design, cut, positions, mesh, mannequin } = settleGarment(REQUEST);
    const gaps = Array.from(mesh.stitches!.a, (from, i) => Math.hypot(...[0, 1, 2].map((axis) => positions[from * 3 + axis] - positions[mesh.stitches!.b[i] * 3 + axis])));
    expect(Math.max(...gaps)).toBeLessThan(0.003);
    const bandIndex = design.pieces.findIndex((piece) => piece.key === "waistband");
    const band = cut.panels[bandIndex];
    const at = (local: number) => band.particleOf[local] * 3;
    // The neckline must stay above the bust; the first study slipped below it.
    expect(Math.min(...Array.from(band.particleOf, (v) => positions[v * 3 + 1]))).toBeGreaterThan(mannequin.landmarks.bustY + 0.02);
    // Both edges of the stay retain their cut length on the wearer, not only in the hanging-strip fixture.
    for (const y of [Math.min(...band.points.map((p) => p.y)), Math.max(...band.points.map((p) => p.y))]) {
      const row = band.points.map((p, i) => ({ ...p, i })).filter((p) => Math.abs(p.y - y) < 1e-9).sort((a, b) => a.x - b.x);
      const flat = row[row.length - 1].x - row[0].x;
      const sewn = row.slice(1).reduce((sum, p, i) => sum + Math.hypot(...[0, 1, 2].map((axis) => positions[at(p.i) + axis] - positions[at(row[i].i) + axis])), 0);
      expect(sewn / flat).toBeGreaterThan(0.98);
      expect(sewn / flat).toBeLessThan(1.02);
    }
    for (const part of drapedParts(design, cut, positions)) {
      expect(part.position.length).toBe(part.flat.length);
      expect([...part.position, ...part.flat, ...part.uv].every(Number.isFinite)).toBe(true);
      expect(part.index.length).toBeGreaterThan(0);
    }
  }, 120000);
});
