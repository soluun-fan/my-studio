import { describe, expect, it } from "vitest";
import { DEFAULT_SPEC, DRAPE_PARTICLE_DISTANCE, FOLD_STRENGTH_MAX_FACTOR, NECKBAND_SEAM_FOLD, STRENGTHEN_BEND_FACTOR } from "@/lib/constants";
import { foldStrengthFactor } from "@/lib/drape/foldStrengthFactor";
import { drapeHinges } from "@/lib/drape/drapeHinges";
import { buildMannequin } from "@/lib/mannequin/buildMannequin";
import { draftPattern } from "@/lib/pattern/draftPattern";
import { clothOf } from "@/lib/garment/clothOf";
import { cutGarment } from "@/lib/garment/cutGarment";
import { designGarment } from "@/lib/garment/designGarment";
import type { GarmentDesign } from "@/types/garment";

const RIGIDITY = 1e-5;
const design = designGarment(DEFAULT_SPEC, draftPattern(DEFAULT_SPEC), buildMannequin({ measurements: DEFAULT_SPEC.measurements, mannequin: { kind: "form", gender: "male", display: "shoulders", pose: "relaxed" } }));
const unfolded: GarmentDesign = { ...design, seams: design.seams.map((seam) => ({ a: seam.a, b: seam.b })) };
const hingesOf = (garment: GarmentDesign) => {
  const cut = cutGarment(garment, DRAPE_PARTICLE_DISTANCE);
  const mesh = clothOf(garment, cut, new Float64Array(cut.looseCount * 3), true);
  return drapeHinges(mesh, () => RIGIDITY);
};

describe("fold strength", () => {
  it("runs from the fabric alone at 0 to the strongest factor at 100, and holds values outside 0–100", () => {
    expect(foldStrengthFactor(0)).toBe(1);
    expect(foldStrengthFactor(100)).toBe(FOLD_STRENGTH_MAX_FACTOR);
    expect(foldStrengthFactor(-20)).toBe(1);
    expect(foldStrengthFactor(250)).toBe(FOLD_STRENGTH_MAX_FACTOR);
  });
});

describe("folded seams and strengthened pieces", () => {
  const plain = hingesOf(unfolded), folded = hingesOf(design);

  it("leave a garment without them exactly as before: every hinge flat at rest, no rest angles at all", () => {
    expect(plain.restAngle).toBeUndefined();
  });

  it("give only the hinges on the neckband seam the fold's angle and strength", () => {
    const angle = ((NECKBAND_SEAM_FOLD.angleDeg - 180) * Math.PI) / 180, strength = foldStrengthFactor(NECKBAND_SEAM_FOLD.strength);
    expect(folded.a.length).toBe(plain.a.length);
    let marked = 0;
    for (let h = 0; h < plain.a.length; h++) {
      const rest = folded.restAngle![h];
      if (rest === 0) { expect(folded.compliance[h]).toBe(plain.compliance[h]); continue; }
      marked++;
      expect(rest).toBeCloseTo(angle, 12);
      expect((folded.compliance[h] * strength) / plain.compliance[h]).toBeCloseTo(1, 12);
    }
    // One hinge between each pair of neighbouring points round the neckline.
    expect(marked).toBeGreaterThan(20);
  });

  it("make a strengthened piece that many times stiffer in bending, and no other", () => {
    const strengthened: GarmentDesign = { ...unfolded, pieces: unfolded.pieces.map((piece) => (piece.key === "front" ? { ...piece, strengthen: true } : piece)) };
    const cut = cutGarment(strengthened, DRAPE_PARTICLE_DISTANCE);
    const mesh = clothOf(strengthened, cut, new Float64Array(cut.looseCount * 3), true);
    const stiff = drapeHinges(mesh, (a, b) => RIGIDITY * (mesh.isStrengthened?.[a] && mesh.isStrengthened[b] ? STRENGTHEN_BEND_FACTOR : 1));
    let stiffer = 0;
    for (let h = 0; h < plain.a.length; h++) {
      const ratio = plain.compliance[h] / stiff.compliance[h];
      expect([1, STRENGTHEN_BEND_FACTOR].some((factor) => Math.abs(ratio - factor) < 1e-9)).toBe(true);
      if (ratio > 1) stiffer++;
    }
    expect(stiffer).toBeGreaterThan(100);
  });
});
