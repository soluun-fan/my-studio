import { describe, expect, it } from "vitest";
import { DEFAULT_SPEC } from "@/lib/constants";
import { FABRIC_PRESETS } from "@/lib/cloth/fabricPresets";
import { createDrapeState } from "@/lib/drape/createDrapeState";
import { grainStrain } from "@/lib/drape/grainStrain";
import { pieceContactsSchema } from "@/lib/drape/pieceContactsSchema";
import { clothOf } from "@/lib/garment/clothOf";
import { pieceFabricSlots } from "@/lib/garment/pieceFabricSlots";
import { pieceSlots } from "@/lib/garment/pieceSlots";
import { settleGarment } from "@/lib/garment/settleGarment";
import { sewnGarmentOf } from "@/lib/garment/sewnGarmentOf";
import { wearerOf } from "@/lib/garment/wearerOf";
import type { DrapeRequest } from "@/types/drape";

const FORM = { kind: "form", gender: "male", display: "shoulders", pose: "relaxed" } as const;
const jersey = FABRIC_PRESETS.jersey;
const sewn = sewnGarmentOf(DEFAULT_SPEC, wearerOf(DEFAULT_SPEC, FORM));
const { design, cut, loose } = sewn;
const plain = clothOf(design, cut, loose, true);
const front = design.pieces.findIndex((piece) => piece.key === "front");
/** Offset (in triangles) of each piece's triangles in the cloth: pieces in order. */
const firstTriangle = design.pieces.map((_, k) => cut.panels.slice(0, k).reduce((sum, panel) => sum + panel.triangles.length / 3, 0));
const massOf = (mesh: typeof plain) => createDrapeState(mesh, jersey).inverseMass.reduce((sum, w) => sum + (w > 0 ? 1 / w : 0), 0);

describe("shrinkage per piece (plan D6, CLO's Shrinkage Weft / Warp)", () => {
  it("with no shrinkage gives the cloth exactly as before", () => {
    const slots = pieceSlots(design, cut, jersey);
    expect(Array.from(slots.corners)).toEqual(Array.from(plain.corners));
    expect(slots).toMatchObject(pieceFabricSlots(design, cut, jersey));
    expect(slots.contactLayers).toBeUndefined();
  });

  it("scales a piece's flat shape across and along the grain, and keeps its mass", () => {
    const slots = pieceSlots(design, cut, jersey, undefined, { front: { weftPct: 90, warpPct: 95 } });
    const start = firstTriangle[front] * 6, end = start + cut.panels[front].triangles.length * 2;
    for (let i = start; i < end; i += 2) {
      expect(slots.corners[i]).toBeCloseTo(plain.corners[i] * 0.9, 12);
      expect(slots.corners[i + 1]).toBeCloseTo(plain.corners[i + 1] * 0.95, 12);
    }
    expect(slots.corners[end]).toBe(plain.corners[end]);
    // Seam points take one piece's fabric for the triangles of both, so the total is kept to within a little.
    expect(massOf({ ...plain, ...slots }) / massOf(plain)).toBeCloseTo(1, 1);
  });

  it("is checked in the drape request: 80 … 120 %", () => {
    expect(pieceContactsSchema.safeParse({ front: { weftPct: 90, warpPct: 110 } }).success).toBe(true);
    expect(pieceContactsSchema.safeParse({ front: { warpPct: 70 } }).success).toBe(false);
  });

  it("draws a tee's front up when it shrinks along the grain", () => {
    const request: DrapeRequest = { spec: DEFAULT_SPEC, fabric: "jersey", mannequin: FORM };
    const warpOf = (settings?: DrapeRequest["pieceContacts"]) => {
      const { state, cut: settled } = settleGarment({ ...request, pieceContacts: settings });
      const k = front, triangles = settled.panels[k].triangles, first = firstTriangle[k];
      const flat = plain.corners, warps: number[] = [];
      for (let t = 0; t < triangles.length / 3; t++) {
        const c = (first + t) * 6, ax = flat[c + 2] - flat[c], ay = flat[c + 3] - flat[c + 1], bx = flat[c + 4] - flat[c], by = flat[c + 5] - flat[c + 1];
        const det = ax * by - bx * ay, inverse = [by / det, -bx / det, -ay / det, ax / det];
        const ids = [0, 1, 2].map((n) => state.grain.triangles[(first + t) * 3 + n]);
        warps.push(grainStrain(state.positions, ids[0], ids[1], ids[2], inverse)[1]);
      }
      return warps.sort((a, b) => a - b)[warps.length >> 1];
    };
    const before = warpOf(), after = warpOf({ front: { warpPct: 90 } });
    // Against its cut length the front hangs about a tenth shorter: within 2 % of the 90 % it was given, and well below as cut.
    expect(after).toBeLessThan(before - 0.06);
    expect(Math.abs(after - 0.9)).toBeLessThan(0.03);
  }, 300_000);
});
