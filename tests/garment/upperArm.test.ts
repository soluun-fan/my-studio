import { describe, expect, it } from "vitest";
import { DEFAULT_SPEC, DRAPE_SUBSTEP } from "@/lib/constants";
import { measureUpperArm } from "@/lib/body/measureUpperArm";
import { settleGarment } from "@/lib/garment/settleGarment";
import { fitFigure } from "@/lib/mannequin/fitFigure";
import { loadBodyModel } from "@/lib/mannequin/loadBodyModel";
import type { MannequinGender } from "@/types/garment3d";
import { garmentCrossings } from "./garmentCrossings";

const armOf = (gender: MannequinGender, upperArm?: number) => {
  const body = fitFigure(DEFAULT_SPEC.measurements, gender, undefined, upperArm === undefined ? undefined : { upperArm });
  return measureUpperArm(body.model, body.positions, loadBodyModel(gender).tape.arm);
};

// The CLO plan, item 7: the avatar. A whole body can be given its own upper-arm girth (ISO 8559-1, half way to the elbow).
describe("a body's own upper-arm girth (2026-12-10)", () => {
  it.each([["female", 24], ["female", 36], ["male", 40]] as const)("a %s body asked for %i cm arms has them, its torso unchanged", (gender, girth) => {
    expect(Math.abs(armOf(gender, girth) - girth)).toBeLessThan(0.5);
    const usual = fitFigure(DEFAULT_SPEC.measurements, gender), own = fitFigure(DEFAULT_SPEC.measurements, gender, undefined, { upperArm: girth });
    expect(own.landmarks.bustY).toBeCloseTo(usual.landmarks.bustY, 2);
  }, 120000);

  it("without one, the arms are what the body's size gives (about 28 cm on the usual woman)", () => {
    expect(armOf("female")).toBeGreaterThan(26);
    expect(armOf("female")).toBeLessThan(31);
  }, 60000);

  it("a jersey tee rests on 40 cm arms without passing through itself", () => {
    const { state, mesh } = settleGarment({ spec: DEFAULT_SPEC, fabric: "jersey", mannequin: { kind: "body", gender: "female", display: "full", pose: "relaxed", details: { upperArm: 40 } } });
    expect(garmentCrossings(state.positions, mesh.triangles)).toBe(0);
    const fastest = state.positions.reduce((most, value, i) => Math.max(most, Math.abs(value - state.previous[i]) / DRAPE_SUBSTEP), 0);
    expect(fastest).toBeLessThan(0.5);
  }, 120000);
});
