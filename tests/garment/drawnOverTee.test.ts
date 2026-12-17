import { describe, expect, it } from "vitest";
import { settleGarment } from "@/lib/garment/settleGarment";
import { garmentCrossings } from "./garmentCrossings";
import { VIDEO_TOP } from "./videoTop";

// Handover item 4 (the owner's CLO video, step 2): a top drawn by hand over the drafted tee, which stays on. Drawn pieces are laid
// one layer out from the drafted ones, so they are on contact layer 1 too and stay outside the tee. Before, this top gave 215
// crossings, all of it through the tee (Claude 2-T3, 2026-12-17).
const MANNEQUIN = { kind: "form", gender: "female", display: "shoulders", pose: "relaxed" } as const;

describe("drawn pieces over the drafted tee", () => {
  const { design, cut, mesh, positions: p } = settleGarment({ spec: VIDEO_TOP, fabric: "jersey", mannequin: MANNEQUIN });
  const ownerOf = new Map<number, string>();
  design.pieces.forEach(({ key }, k) => cut.panels[k].particleOf.forEach((v) => { if (!ownerOf.has(v)) ownerOf.set(v, key); }));

  it("settles: every position finite", () => {
    expect(Array.from(p).every(Number.isFinite)).toBe(true);
  });

  it("no drawn piece passes through the tee, nor any cloth through cloth", () => {
    const where = new Map<string, number>();
    const count = garmentCrossings(p, mesh.triangles, ([a], t) => {
      const pair = [ownerOf.get(a), ownerOf.get(mesh.triangles[t])].sort().join(" through ");
      where.set(pair, (where.get(pair) ?? 0) + 1);
    });
    expect(count, JSON.stringify([...where])).toBe(0);
  });
}, 600000);
