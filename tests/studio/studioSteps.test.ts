import { describe, expect, it } from "vitest";
import { readStepParam } from "@/app/(main)/studio/_features/readStepParam";
import { stepViewOf } from "@/app/(main)/studio/_features/stepViewOf";
import { STUDIO_STEPS } from "@/app/(main)/studio/_features/studioSteps";
import { stepsText as english } from "@/lib/i18n/en/stepsText";
import { stepsText as mongolian } from "@/lib/i18n/mn/stepsText";

// The studio's five steps (D-103): style → size → pattern → sew → print, each opening on its own view.
describe("studio steps", () => {
  it("runs style, size, pattern, sew, print in that order", () => {
    expect(STUDIO_STEPS).toEqual(["style", "size", "pattern", "sew", "print"]);
  });

  it("opens the pattern and print steps on the pattern, the others in 3D", () => {
    expect(STUDIO_STEPS.map(stepViewOf)).toEqual(["3d", "3d", "pattern", "3d", "pattern"]);
  });

  it("reads a step from a link or storage, and opens Style for the old Fabric step", () => {
    expect(readStepParam("sew")).toBe("sew");
    expect(readStepParam("fabric")).toBe("style");
    expect(readStepParam("cut")).toBeNull();
    expect(readStepParam(null)).toBeNull();
  });

  it("names every step, its intro and its main button in both languages", () => {
    for (const text of [english, mongolian]) {
      for (const step of STUDIO_STEPS) {
        expect(text.names[step]).toBeTruthy();
        expect(text.intros[step]).toBeTruthy();
      }
      expect(Object.keys(text.primary)).toEqual(["style", "size", "pattern", "sew"]);
    }
    expect(mongolian.primary.size).toBe("Эсгүүр гаргах");
    expect(mongolian.primary.pattern).toBe("Оёж үзэх");
    expect(mongolian.names.sew).toBe("Оёж үзэх");
  });
});
