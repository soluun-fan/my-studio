import { describe, expect, it } from "vitest";
import { DEFAULT_SPEC, DRAPE_SUBSTEP, VIEWER } from "@/lib/constants";
import { settleGarment } from "@/lib/garment/settleGarment";
import { buildMannequin } from "@/lib/mannequin/buildMannequin";
import { applyGarmentKind } from "@/lib/pattern/applyGarmentKind";
import type { MannequinGender } from "@/types/garment3d";
import { garmentCrossings } from "./garmentCrossings";

const settings = (gender: MannequinGender, height?: number) => ({ kind: "body", gender, display: "full", pose: "relaxed", height }) as const;
const span = (positions: Float64Array) => {
  let low = Infinity, high = -Infinity;
  for (let v = 1; v < positions.length; v += 3) [low, high] = [Math.min(low, positions[v]), Math.max(high, positions[v])];
  return { low, high };
};

// The CLO plan, item 7: the avatar. A whole body can be given its own height.
describe("a body's own height (2026-12-09)", () => {
  it.each([["female", 150], ["male", 195]] as const)("a %s body of %i cm stands that tall, its neck where garments are placed", (gender, height) => {
    const usual = buildMannequin({ measurements: DEFAULT_SPEC.measurements, mannequin: settings(gender) });
    const own = buildMannequin({ measurements: DEFAULT_SPEC.measurements, mannequin: settings(gender, height) });
    const { low, high } = span(own.surface.positions);
    expect(Math.abs((high - low) * 100 - height)).toBeLessThan(1);
    // Garments hang from the neck point: it stays put, and the feet move instead.
    expect(span(usual.surface.positions).high - VIEWER.neckY).toBeGreaterThan(0.2);
    expect(Math.abs(high - span(usual.surface.positions).high)).toBeLessThan(0.05);
  }, 60000);

  it("a dress form keeps its stand", () => {
    const form = (height?: number) => buildMannequin({ measurements: DEFAULT_SPEC.measurements, mannequin: { kind: "form", gender: "female", display: "shoulders", pose: "relaxed", height } });
    expect(span(form(195).surface.positions)).toEqual(span(form().surface.positions));
  }, 60000);

  // Cloth meets the floor the feet stand on: at 195 cm it had stopped 23 cm above them, where the usual body's floor is, and the hems
  // piled up there (27 crossings). Trousers longer than the legs pile up on any floor (an open fault), so the short body's are cut to fit.
  it.each([["tee", "female", 150, 70], ["tee", "male", 195, 70], ["pants", "male", 195, 100], ["pants", "female", 150, 85]] as const)("a jersey %s on a %s body of %i cm rests without passing through itself", (kind, gender, height, length) => {
    const spec = applyGarmentKind(DEFAULT_SPEC, kind);
    const { state, mesh } = settleGarment({ spec: { ...spec, measurements: { ...spec.measurements, length } }, fabric: "jersey", mannequin: settings(gender, height) });
    expect(garmentCrossings(state.positions, mesh.triangles)).toBe(0);
    const fastest = state.positions.reduce((most, value, i) => Math.max(most, Math.abs(value - state.previous[i]) / DRAPE_SUBSTEP), 0);
    expect(fastest).toBeLessThan(0.5);
  }, 120000);
});
