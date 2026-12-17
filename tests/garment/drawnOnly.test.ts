import { describe, expect, it } from "vitest";
import { specSchema } from "@/app/(main)/studio/_features/specSchema";
import { drapedParts } from "@/lib/garment/drapedParts";
import { LiveCloth } from "@/lib/garment/LiveCloth";
import { settleGarment } from "@/lib/garment/settleGarment";
import { wearerOf } from "@/lib/garment/wearerOf";
import { buildMannequin } from "@/lib/mannequin/buildMannequin";
import { meshOfMannequin } from "@/lib/mannequin/meshOfMannequin";
import { draftPattern } from "@/lib/pattern/draftPattern";
import { VIEWER } from "@/lib/constants";
import type { GarmentSpec } from "@/types/pattern";
import { garmentCrossings } from "./garmentCrossings";
import { VIDEO_TOP } from "./videoTop";

// Handover item 5 (the owner's CLO video, step 2): a garment of drawn pieces only, "start from nothing". `spec.isDrawnOnly`
// drafts nothing, so the four drawn halves of the video's top (two of them B7 mirrors) are the whole garment.
const MANNEQUIN = { kind: "form", gender: "female", display: "shoulders", pose: "relaxed" } as const;
const HALVES = ["free-1", "free-2", "free-3", "free-4"];
const DRAWN: GarmentSpec = { ...VIDEO_TOP, isDrawnOnly: true };

describe("a garment of drawn pieces only", () => {
  it("drafts nothing but the drawn pieces; without the flag the tee is drafted as before", () => {
    expect(draftPattern(DRAWN).pieces.map(({ id }) => id).sort()).toEqual(HALVES);
    expect(draftPattern(VIDEO_TOP).pieces.length).toBeGreaterThan(HALVES.length);
    expect(specSchema.safeParse(DRAWN).success).toBe(true);
    expect(specSchema.safeParse({ ...DRAWN, isDrawnOnly: "yes" }).success).toBe(false);
  });

  it("an empty garment (no drawn pieces yet) drafts an empty sheet", () => {
    const empty = draftPattern({ ...VIDEO_TOP, freePieces: undefined, seams: undefined, isDrawnOnly: true });
    expect(empty.pieces).toEqual([]);
  });

  describe("draped", () => {
    const { design, cut, mesh, positions: p } = settleGarment({ spec: DRAWN, fabric: "jersey", mannequin: MANNEQUIN });

    it("cuts only the four halves and hangs them from the shoulders, nothing through anything", () => {
      expect(design.pieces.map(({ key }) => key).sort()).toEqual(HALVES);
      expect(Array.from(p).every(Number.isFinite)).toBe(true);
      for (const part of drapedParts(design, cut, p)) {
        let high = -Infinity, low = Infinity;
        for (let v = 1; v < part.position.length; v += 3) [high, low] = [Math.max(high, part.position[v]), Math.min(low, part.position[v])];
        // Resting on the shoulders, the hem 50–75 cm below: sewn and hanging, as with the tee switched off (videoSteps23).
        expect(Math.abs(high - VIEWER.neckY), part.key).toBeLessThan(0.06);
        expect(high - low, part.key).toBeGreaterThan(0.5);
        expect(high - low, part.key).toBeLessThan(0.75);
      }
      expect(garmentCrossings(p, mesh.triangles)).toBe(0);
    });
  });

  it("the live cloth takes it too: it falls, sews and stays finite", () => {
    const wearer = wearerOf(DRAWN, MANNEQUIN);
    const body = meshOfMannequin(buildMannequin(wearer));
    const cloth = new LiveCloth({ spec: DRAWN, fabric: "jersey", wearer, body, relaxed: body });
    for (let step = 0; step < 120; step++) cloth.step();
    expect(cloth.parts.map(({ key }) => key).sort()).toEqual(HALVES);
    expect(cloth.frame().positions.every(Number.isFinite)).toBe(true);
  });
}, 600000);
