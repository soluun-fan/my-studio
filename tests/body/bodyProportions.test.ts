import { describe, expect, it } from "vitest";
import { fitBody } from "@/lib/body/fitBody";
import { girthAt } from "@/lib/body/girthAt";
import { jointHeight } from "@/lib/body/jointHeight";
import { regionTriangles } from "@/lib/body/regionTriangles";
import { loadBodyModel } from "@/lib/mannequin/loadBodyModel";
import type { BodyModel, BodyRegion } from "@/types/body";

/** Bodies the measurement dialog allows, from small to its largest, plus apple and pear figures (cm). */
const SIZES = { small: [80, 62, 88], average: [96, 82, 98], large: [116, 104, 116], larger: [130, 120, 130], largest: [150, 140, 155] };
const APPLE = [110, 110, 100];
const HEIGHT = 170;

/** Girth (cm) of one limb or the neck, a share of the way along its bone. */
function limbGirth(model: BodyModel, positions: Float64Array, region: BodyRegion, from: string, to: string, share: number) {
  const low = jointHeight(model, positions, from);
  return girthAt(positions, regionTriangles(model, [region]), low + share * (jointHeight(model, positions, to) - low)) * 100;
}

function fitted(gender: "female" | "male", [bust, waist, hip]: number[]) {
  const { model, tape } = loadBodyModel(gender);
  const body = fitBody(model, { height: HEIGHT, bust, waist, hip }, tape);
  const { positions } = body;
  return {
    ...body,
    neck: limbGirth(model, positions, "neck", "joint-neck", "joint-head", 0.5),
    upperArm: limbGirth(model, positions, "armLeft", "joint-l-elbow", "joint-l-shoulder", 0.4),
    thigh: limbGirth(model, positions, "legLeft", "joint-l-knee", "joint-l-upper-leg", 0.7),
    ribs: jointHeight(model, positions, "joint-spine-2"),
    pelvisTop: jointHeight(model, positions, "joint-spine-4"),
  };
}

describe("body proportions across the measurement range", () => {
  for (const gender of ["female", "male"] as const) {
    const bodies = Object.fromEntries(Object.entries(SIZES).map(([name, size]) => [name, fitted(gender, size)]));

    it(`${gender}: every size up to the largest the dialog allows is reached within 2 cm`, () => {
      for (const [name, size] of Object.entries(SIZES)) {
        const { measurements } = bodies[name];
        expect([measurements.bust - size[0], measurements.waist - size[1], measurements.hip - size[2]].map(Math.abs).every((miss) => miss < 2)).toBe(true);
      }
    });

    it(`${gender}: a larger body is larger all over: neck, upper arms and thighs grow with the torso`, () => {
      const [average, larger] = [bodies.average, bodies.larger];
      const torso = larger.measurements.bust / average.measurements.bust - 1;
      for (const part of ["neck", "upperArm", "thigh"] as const) expect(larger[part] / average[part] - 1).toBeGreaterThan(torso * 0.4);
    });

    it(`${gender}: ordinary sizes come from build, not from local shape targets pushed past their range`, () => {
      for (const name of ["small", "average", "large", "larger"]) {
        const { shape } = bodies[name];
        for (const weight of Object.values(shape.measures)) expect(Math.abs(weight)).toBeLessThan(1.25);
        expect(shape.measures["stomach/stomach-pregnant"] ?? 0).toBe(0);
      }
    });

    it(`${gender}: a waist as big as the hips stays at the natural waist and is reached`, () => {
      const apple = fitted(gender, APPLE);
      expect(apple.landmarks.waistY).toBeGreaterThan(apple.pelvisTop);
      expect(apple.landmarks.waistY).toBeLessThan(apple.ribs + 0.02);
      expect(apple.landmarks.hipY).toBeLessThan(apple.pelvisTop);
      for (const [key, value] of [["bust", APPLE[0]], ["waist", APPLE[1]], ["hip", APPLE[2]]] as const) expect(Math.abs(apple.measurements[key] - value)).toBeLessThan(2);
    });
  }
}, 600000);
