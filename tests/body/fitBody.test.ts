import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { composeBody } from "@/lib/body/composeBody";
import { fitBody } from "@/lib/body/fitBody";
import { measureBody } from "@/lib/body/measureBody";
import { parseBodyFile } from "@/lib/body/parseBodyFile";
import { regionTriangles } from "@/lib/body/regionTriangles";
import type { BodyMeasurements } from "@/types/body";

function load(gender: "female" | "male") {
  const file = readFileSync(`public/body/${gender}.bin`);
  const model = parseBodyFile(file.buffer.slice(file.byteOffset, file.byteOffset + file.byteLength));
  return { model, tape: { torso: regionTriangles(model, ["torso"]), seat: regionTriangles(model, ["torso", "legLeft", "legRight"]), arm: regionTriangles(model, ["armLeft"]) } };
}

const bodies: Record<"female" | "male", BodyMeasurements[]> = {
  female: [{ height: 165, bust: 88, waist: 70, hip: 96 }, { height: 160, bust: 104, waist: 88, hip: 112 }, { height: 172, bust: 80, waist: 62, hip: 88 }],
  male: [{ height: 178, bust: 100, waist: 86, hip: 100 }, { height: 170, bust: 116, waist: 104, hip: 110 }, { height: 185, bust: 92, waist: 76, hip: 94 }],
};

describe("realistic body from measurements (CC0 MakeHuman)", () => {
  for (const gender of ["female", "male"] as const) {
    const { model, tape } = load(gender);

    it(`${gender}: the average body is a real adult shape, its landmarks in order`, () => {
      const { measurements, landmarks } = measureBody(model, composeBody(model, {}), tape);
      expect(measurements.height).toBeGreaterThan(gender === "female" ? 155 : 168);
      expect(measurements.waist).toBeLessThan(measurements.bust);
      expect(measurements.waist).toBeLessThan(measurements.hip);
      expect(landmarks.hipY).toBeLessThan(landmarks.waistY);
      expect(landmarks.waistY).toBeLessThan(landmarks.bustY);
      expect(landmarks.bustY).toBeLessThan(landmarks.armpitY);
    });

    for (const wanted of bodies[gender]) {
      it(`${gender}: a tape on the fitted body reads ${wanted.height}/${wanted.bust}/${wanted.waist}/${wanted.hip} within 0.5 cm`, () => {
        const { measurements } = fitBody(model, wanted, tape);
        for (const key of ["height", "bust", "waist", "hip"] as const) expect(Math.abs(measurements[key] - wanted[key])).toBeLessThan(0.5);
      }, 60000);
    }
  }

  it("women and men differ in shape, not only size: a lower waist-to-hip ratio for the average woman", () => {
    const ratio = (gender: "female" | "male") => {
      const { model, tape } = load(gender);
      const { measurements } = measureBody(model, composeBody(model, {}), tape);
      return measurements.waist / measurements.hip;
    };
    expect(ratio("female")).toBeLessThan(ratio("male") - 0.05);
  });
});
