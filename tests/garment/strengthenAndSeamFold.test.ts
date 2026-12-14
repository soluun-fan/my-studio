import { describe, expect, it } from "vitest";
import { FABRIC_PRESETS } from "@/lib/cloth/fabricPresets";
import { createDrapeState } from "@/lib/drape/createDrapeState";
import { stepDrape } from "@/lib/drape/stepDrape";
import { clothOf } from "@/lib/garment/clothOf";
import type { GarmentDesign, SeamFold } from "@/types/garment";
import { droopAt } from "../drape/offGrainDroop";
import { constructionPiece } from "./constructionPiece";
import { constructionState } from "./constructionState";

const AIR = { field: null, limbs: [], holdsSleeves: false };

/** Two 20 × 10 cm coupons, the second hanging just below the first, its top sewn to the first's bottom with `fold`. */
const sewnPair = (fold?: SeamFold) => {
  const upper = constructionPiece("upper", 0.2, 0.1), lower = constructionPiece("lower", 0.2, 0.1);
  lower.placement = { ...lower.placement, y: 1.2 - 0.11 };
  const design: GarmentDesign = { pieces: [upper, lower], seams: [{ a: ["upper", "bottom"], b: ["lower", "top"], fold }], underarmY: 1.4 };
  const { cut, state } = constructionState(design);
  for (let i = 0; i < 720; i++) stepDrape(state, AIR, 1 / 720);
  const mesh = clothOf(design, cut, state.positions, true);
  const sewn = createDrapeState(mesh, FABRIC_PRESETS.poplin);
  sewn.weight = 0;
  for (let i = 0; i < 1440; i++) stepDrape(sewn, AIR, 1 / 720);
  const mean = (ids: number[]) => [0, 1, 2].map((axis) => ids.reduce((sum, v) => sum + sewn.positions[v * 3 + axis], 0) / ids.length);
  const particles = (k: number) => Array.from(cut.panels[k].particleOf);
  const seam = mean(cut.edges[0].bottom.map((local) => cut.panels[0].particleOf[local]));
  const [up, down] = [mean(particles(0)), mean(particles(1))].map((centre) => centre.map((value, axis) => value - seam[axis]));
  const cos = up.reduce((sum, value, axis) => sum + value * down[axis], 0) / (Math.hypot(...up) * Math.hypot(...down));
  return { mesh, opening: (Math.acos(cos) * 180) / Math.PI };
};

// CLO's Strengthen and seam fold angle (video 12:00–13:00: the collar flops until stiffened), 2026-12-14.
describe("strengthen and seam folds", () => {
  it("a strip strengthened 8× bends like one of twice the bending length", () => {
    const plain = droopAt(0, 0.015, 1, 0.025, 0.1), strengthened = droopAt(0, 0.015, 1, 0.025, 0.1, 8);
    expect(plain - strengthened).toBeGreaterThan(10);
    expect(Math.abs(strengthened - droopAt(0, 0.015, 1, 0.05, 0.1))).toBeLessThan(1);
  });

  it("a seam without a fold lets the two pieces lie flat", () => {
    const { mesh, opening } = sewnPair();
    expect(mesh.folds).toBeUndefined();
    expect(opening).toBeGreaterThan(165);
  });

  it("a seam folded at 90° holds the two pieces at a right angle", () => {
    const { mesh, opening } = sewnPair({ angle: Math.PI / 2, strength: 20 });
    expect(mesh.folds!.length).toBeGreaterThan(10);
    expect(mesh.folds!.every((fold) => fold.strength === 20)).toBe(true);
    expect(Math.abs(opening - 90)).toBeLessThan(15);
  });
});
