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
    const { design, cut, positions, mesh } = settleGarment(REQUEST);
    const gaps = Array.from(mesh.stitches!.a, (from, i) => Math.hypot(...[0, 1, 2].map((axis) => positions[from * 3 + axis] - positions[mesh.stitches!.b[i] * 3 + axis])));
    expect(Math.max(...gaps)).toBeLessThan(0.003);
    for (const part of drapedParts(design, cut, positions)) {
      expect(part.position.length).toBe(part.flat.length);
      expect([...part.position, ...part.flat, ...part.uv].every(Number.isFinite)).toBe(true);
      expect(part.index.length).toBeGreaterThan(0);
    }
  }, 120000);
});
