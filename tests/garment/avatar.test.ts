import { describe, expect, it } from "vitest";
import { DEFAULT_SPEC } from "@/lib/constants";
import { measureBody } from "@/lib/body/measureBody";
import { settleGarment } from "@/lib/garment/settleGarment";
import { wearerOf } from "@/lib/garment/wearerOf";
import { fitFigure } from "@/lib/mannequin/fitFigure";
import { loadBodyModel } from "@/lib/mannequin/loadBodyModel";
import type { AvatarDial, MannequinSettings } from "@/types/garment3d";
import { garmentCrossings } from "./garmentCrossings";

const BODY: MannequinSettings = { kind: "body", gender: "female", display: "full", pose: "relaxed" };
const SIZE = DEFAULT_SPEC.measurements, HEIGHT = 165;

/** The fitted figure with one dial turned: its tape measurements and a few skeleton spans (cm). */
function figureWith(dial?: AvatarDial, value = 1) {
  const body = fitFigure(SIZE, "female", HEIGHT, undefined, dial && { [dial]: value });
  const { measurements, landmarks } = measureBody(body.model, body.positions, loadBodyModel("female").tape);
  const span = (from: string, to: string) => body.joint(from).distanceTo(body.joint(to)) * 100;
  return { measurements, shoulders: span("upperarm_l", "upperarm_r"), arm: span("upperarm_l", "hand_l"), knee: (body.joint("calf_l").y - landmarks.floorY) * 100 };
}

// The avatar has a size of its own (CLO's avatar editor): the garment is drafted in one size and tried on another (2026-12-14).
describe("an avatar apart from the garment", () => {
  it("keeps its own girths whatever size the garment is drafted in; the garment decides only how far down it is needed", () => {
    const { measurements } = wearerOf(DEFAULT_SPEC, { ...BODY, girths: { bust: 110, waist: 95, hip: 115 } });
    expect([measurements.chest, measurements.waist, measurements.hip]).toEqual([110, 95, 115]);
    expect(measurements.length).toBe(wearerOf(DEFAULT_SPEC, BODY).measurements.length);
  });

  it("without girths of its own it is made to the garment's measurements, as before", () => {
    const { measurements } = wearerOf(DEFAULT_SPEC, BODY);
    expect([measurements.chest, measurements.waist, measurements.hip]).toEqual([SIZE.chest, SIZE.waist, SIZE.hip]);
  });

  it("each proportion dial moves its own part while the height and girths stay as set", () => {
    const usual = figureWith();
    const turned = { shoulders: figureWith("shoulders"), arm: figureWith("armLength"), legs: figureWith("legLength"), cup: figureWith("cup"), seat: figureWith("seat") };
    for (const { measurements } of Object.values(turned)) {
      expect(Math.abs(measurements.height - HEIGHT)).toBeLessThan(0.5);
      expect(Math.abs(measurements.bust - SIZE.chest)).toBeLessThan(0.5);
      expect(Math.abs(measurements.waist - SIZE.waist)).toBeLessThan(0.5);
      expect(Math.abs(measurements.hip - SIZE.hip)).toBeLessThan(0.5);
    }
    expect(turned.shoulders.shoulders - usual.shoulders).toBeGreaterThan(1);
    expect(turned.arm.arm - usual.arm).toBeGreaterThan(1.5);
    expect(turned.legs.knee - usual.knee).toBeGreaterThan(1.5);
    expect(figureWith("shoulders", -1).shoulders).toBeLessThan(usual.shoulders - 1);
  }, 240000);

  it.each([["larger", { bust: 106, waist: 92, hip: 108 }], ["smaller", { bust: 86, waist: 70, hip: 92 }]] as const)(
    "a jersey tee drafted at 96 cm settles on a %s avatar without passing through itself",
    (_, girths) => {
      const { state, mesh } = settleGarment({ spec: DEFAULT_SPEC, fabric: "jersey", mannequin: { ...BODY, girths } });
      expect(state.positions.every(Number.isFinite)).toBe(true);
      expect(garmentCrossings(state.positions, mesh.triangles)).toBe(0);
    },
    240000,
  );
});
