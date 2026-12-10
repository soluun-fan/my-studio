import { describe, expect, it } from "vitest";
import { DEFAULT_SPEC } from "@/lib/constants";
import { clothTightness } from "@/lib/drape/clothTightness";
import { settleGarment } from "@/lib/garment/settleGarment";
import type { Fit } from "@/types/pattern";

// The CLO plan, stage 5: a map of where the garment is tight.
describe("the tightness map", () => {
  const tightAround = (fit: Fit) => {
    const { state, design } = settleGarment({ spec: { ...DEFAULT_SPEC, style: { ...DEFAULT_SPEC.style, fit } }, fabric: "jersey", mannequin: { kind: "form", gender: "male", display: "shoulders", pose: "relaxed" } });
    const tight = clothTightness(state);
    expect(tight.every((value) => value >= 0 && value <= 1)).toBe(true);
    // Round the body below the arms, where only the fit pulls the cloth.
    const around = Array.from(tight).filter((_, v) => state.isBodice[v] === 1 && state.positions[v * 3 + 1] < design.underarmY && state.positions[v * 3 + 1] > design.underarmY - 0.2);
    return around.reduce((sum, value) => sum + value, 0) / around.length;
  };

  it("shows a slim tee tighter round the body than an oversized one", () => {
    const slim = tightAround("slim"), oversized = tightAround("oversized");
    expect(slim).toBeGreaterThan(oversized * 2);
    // Cut 24 cm wider than the body, nothing pulls on it there.
    expect(oversized).toBeLessThan(0.1);
  }, 120000);
});
