import { describe, expect, it } from "vitest";
import { DEFAULT_SPEC, DRAPE_PARTICLE_DISTANCE } from "@/lib/constants";
import { cutGarment } from "@/lib/garment/cutGarment";
import { designGarment } from "@/lib/garment/designGarment";
import { wearerOf } from "@/lib/garment/wearerOf";
import { buildMannequin } from "@/lib/mannequin/buildMannequin";
import { draftPattern } from "@/lib/pattern/draftPattern";
import type { MeshedPanel } from "@/types/drape";

const mannequin = buildMannequin(wearerOf(DEFAULT_SPEC, { kind: "form", gender: "male", display: "shoulders", pose: "relaxed" }));
const design = designGarment(DEFAULT_SPEC, draftPattern(DEFAULT_SPEC), mannequin);
/** Sleeves and bands finer, as CLO would set them; the studio's own table stays empty until contact is fixed. */
const FINENESS = { neckband: 0.5, sleeve: 0.75 } as const;
const cut = cutGarment(design, DRAPE_PARTICLE_DISTANCE, FINENESS);

/** Median length of a panel's triangle edges (m), on the flat piece. */
const edgeOf = (panel: MeshedPanel) => {
  const lengths: number[] = [];
  for (let t = 0; t < panel.triangles.length; t += 3) {
    for (let side = 0; side < 3; side++) {
      const a = panel.points[panel.triangles[t + side]], b = panel.points[panel.triangles[t + ((side + 1) % 3)]];
      lengths.push(Math.hypot(a.x - b.x, a.y - b.y));
    }
  }
  return lengths.sort((x, y) => x - y)[lengths.length >> 1];
};
const pieceOf = (key: string) => design.pieces.find((piece) => piece.key === key)!.pieceId;

// Per-piece particle distance (CLO, video 16:00): a piece can be meshed finer than the body panels (2026-12-14).
describe("per-piece mesh fineness", () => {
  it("meshes each tee piece at its own share of the particle distance", () => {
    for (const panel of cut.panels) {
      const share = FINENESS[pieceOf(panel.key) as keyof typeof FINENESS] ?? 1;
      expect(edgeOf(panel) / (DRAPE_PARTICLE_DISTANCE * share)).toBeGreaterThan(0.85);
      expect(edgeOf(panel) / (DRAPE_PARTICLE_DISTANCE * share)).toBeLessThan(1.2);
    }
  });

  it("still sews fine pieces to coarse ones point to point", () => {
    expect(cut.threads.a.length).toBe(cut.threads.b.length);
    const keys = new Set(cut.panels.map((panel) => pieceOf(panel.key)));
    expect(keys.has("sleeve") && keys.has("neckband") && keys.has("front")).toBe(true);
  });
});
