import { describe, expect, it } from "vitest";
import { FABRIC_PRESETS } from "@/lib/cloth/fabricPresets";
import { createDrapeState } from "@/lib/drape/createDrapeState";
import { clothOf } from "@/lib/garment/clothOf";
import { pieceFabricSlots } from "@/lib/garment/pieceFabricSlots";
import type { GarmentDesign } from "@/types/garment";
import { constructionPiece } from "./constructionPiece";
import { constructionState } from "./constructionState";

/** Two 20 × 10 cm coupons sewn edge to edge: the upper one stands for the body ("front"), the lower for a sleeve. */
const sewnPair = () => {
  const upper = { ...constructionPiece("upper", 0.2, 0.1), pieceId: "front" as const }, lower = { ...constructionPiece("lower", 0.2, 0.1), pieceId: "sleeve" as const };
  lower.placement = { ...lower.placement, y: 1.2 - 0.11 };
  const design: GarmentDesign = { pieces: [upper, lower], seams: [{ a: ["upper", "bottom"], b: ["lower", "top"] }], underarmY: 1.4 };
  const { cut, state } = constructionState(design);
  return { design, cut, mesh: clothOf(design, cut, state.positions, true) };
};

// CLO assigns a fabric to each pattern piece, 2026-12-14.
describe("a fabric per piece", () => {
  it("leaves a garment of one fabric exactly as it was", () => {
    const { design, cut, mesh } = sewnPair();
    expect(pieceFabricSlots(design, cut, FABRIC_PRESETS.jersey)).toEqual({});
    const plain = createDrapeState(mesh, FABRIC_PRESETS.jersey);
    const slotted = createDrapeState({ ...mesh, fabrics: [FABRIC_PRESETS.jersey], cloth: new Uint8Array(cut.sewnCount) }, FABRIC_PRESETS.jersey);
    expect(Array.from(slotted.inverseMass)).toEqual(Array.from(plain.inverseMass));
    expect(Array.from(slotted.hinges.compliance)).toEqual(Array.from(plain.hinges.compliance));
    expect(Array.from(slotted.grain.compliance)).toEqual(Array.from(plain.grain.compliance));
  });

  it("weighs, bends and stretches a piece as its own fabric", () => {
    const { design, cut, mesh } = sewnPair();
    const slots = pieceFabricSlots(design, cut, FABRIC_PRESETS.jersey, { sleeve: "denim" });
    const state = createDrapeState({ ...mesh, ...slots }, FABRIC_PRESETS.jersey);
    const plain = createDrapeState(mesh, FABRIC_PRESETS.jersey);
    const body = cut.panels[0].particleOf[0], sleeve = cut.panels[1].particleOf[cut.panels[1].particleOf.length - 1];
    expect(slots.cloth?.[sleeve]).toBe(1);
    expect(state.inverseMass[body]).toBeCloseTo(plain.inverseMass[body], 12);
    // Denim is heavier than jersey: the same point weighs gsm-for-gsm more.
    expect(plain.inverseMass[sleeve] / state.inverseMass[sleeve]).toBeCloseTo(FABRIC_PRESETS.denim.gsm / FABRIC_PRESETS.jersey.gsm, 6);
    const stiffer = Array.from(state.grain.compliance).filter((value, k) => value < plain.grain.compliance[k]).length;
    expect(stiffer).toBeGreaterThan(0);
    expect(Math.min(...Array.from(state.hinges.compliance))).toBeLessThan(Math.min(...Array.from(plain.hinges.compliance)));
  });
});
