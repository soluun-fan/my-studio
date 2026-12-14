import { describe, expect, it } from "vitest";
import { DEFAULT_SPEC } from "@/lib/constants";
import type { BodyDetails } from "@/lib/body/fitBody";
import { settleGarment } from "@/lib/garment/settleGarment";
import { wearerOf } from "@/lib/garment/wearerOf";
import { fitFigure } from "@/lib/mannequin/fitFigure";
import type { MannequinSettings } from "@/types/garment3d";
import { garmentCrossings } from "./garmentCrossings";

const BODY: MannequinSettings = { kind: "body", gender: "female", display: "full", pose: "relaxed" };
const SIZE = DEFAULT_SPEC.measurements, HEIGHT = 165;

/** What a tape reads on the woman fitted to the usual size and height, with the given detail measurements. */
const measuresWith = (details?: BodyDetails) => fitFigure(SIZE, "female", HEIGHT, details).measures;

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

  it("reads like a real person where it is left at usual (a 168 cm woman: ISO 8559-1 style tapes)", () => {
    const usual = measuresWith();
    expect(usual.inseam).toBeGreaterThan(74);
    expect(usual.inseam).toBeLessThan(84);
    expect(usual.shoulder).toBeGreaterThan(34);
    expect(usual.shoulder).toBeLessThan(40);
    expect(usual.thigh).toBeGreaterThan(50);
    expect(usual.thigh).toBeLessThan(65);
  }, 60000);

  it.each([["inseam", 84], ["inseam", 74], ["shoulder", 40], ["shoulder", 33], ["armLength", 56], ["backLength", 38], ["neck", 33], ["thigh", 62], ["upperArm", 30]] as const)(
    "a %s of %i cm set on its own is what the tape reads, with the height and girths kept",
    (key, value) => {
      const measures = measuresWith({ [key]: value });
      expect(Math.abs(measures[key] - value)).toBeLessThan(1);
      expect(Math.abs(measures.height - HEIGHT)).toBeLessThan(0.5);
      for (const [girth, wanted] of [["bust", SIZE.chest], ["waist", SIZE.waist], ["hip", SIZE.hip]] as const) expect(Math.abs(measures[girth] - wanted)).toBeLessThan(0.5);
    },
    60000,
  );

  it("several set together are all kept", () => {
    const wanted = { inseam: 76, backLength: 35, shoulder: 37.5, armLength: 51, neck: 31 } as const;
    const measures = measuresWith(wanted);
    for (const [key, value] of Object.entries(wanted) as [keyof typeof wanted, number][]) expect(Math.abs(measures[key] - value)).toBeLessThan(1);
  }, 120000);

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
