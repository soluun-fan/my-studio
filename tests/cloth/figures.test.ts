import { describe, expect, it } from "vitest";
import { DEFAULT_SPEC, VIEWER } from "@/lib/constants";
import { girthAt } from "@/lib/body/girthAt";
import { pushOffBody } from "@/lib/cloth/pushOffBody";
import { buildMannequin } from "@/lib/mannequin/buildMannequin";
import { clothFormOf } from "@/lib/mannequin/clothFormOf";
import { surfaceProbe } from "./surfaceProbe";
import type { MannequinSettings } from "@/types/garment3d";

const { measurements } = DEFAULT_SPEC;
const settings = (kind: MannequinSettings["kind"], gender: MannequinSettings["gender"], display: MannequinSettings["display"] = "full"): MannequinSettings => ({ kind, gender, display, pose: "relaxed" });

describe.each(["male", "female"] as const)("%s mannequin", (gender) => {
  it.each([80, 96, 120])("has the chest, waist and hip it was asked for (%i cm chest)", (chest) => {
    const { surface, landmarks } = buildMannequin({ measurements: { ...measurements, chest }, mannequin: settings("form", gender, "torso") });
    const { positions, parts } = surface;
    const triangles = surface.triangles.filter((_, k) => !parts[surface.triangles[k - (k % 3)]].startsWith("arm"));
    expect(Math.abs(girthAt(positions, triangles, landmarks.bustY) * 100 - chest)).toBeLessThan(1);
    expect(Math.abs(girthAt(positions, triangles, landmarks.waistY) * 100 - measurements.waist)).toBeLessThan(1);
    expect(Math.abs(girthAt(positions, triangles, landmarks.hipY) * 100 - measurements.hip)).toBeLessThan(1);
  }, 60000);

  it.each([["form", "torso"], ["form", "shoulders"], ["form", "full"], ["body", "full"]] as const)("is one closed surface, so cloth cannot slip inside (%s, %s)", (kind, display) => {
    const { surface: { positions, triangles } } = buildMannequin({ measurements, mannequin: settings(kind, gender, display) });
    // Closed: every edge is walked as often one way as the other. Flat ends have edge points of their own (a crisp edge).
    const place = new Map<string, number>();
    const spot = (v: number) => {
      const key = positions.slice(v * 3, v * 3 + 3).join(" ");
      if (!place.has(key)) place.set(key, v);
      return place.get(key)!;
    };
    const walked = new Map<string, number>();
    for (let t = 0; t < triangles.length; t += 3) for (let k = 0; k < 3; k++) {
      const a = spot(triangles[t + k]), b = spot(triangles[t + ((k + 1) % 3)]);
      if (a === b) continue;
      const edge = `${Math.min(a, b)}-${Math.max(a, b)}`;
      walked.set(edge, (walked.get(edge) ?? 0) + (a < b ? 1 : -1));
    }
    expect([...walked.values()].filter((balance) => balance !== 0).length).toBe(0);
    expect(positions.every(Number.isFinite)).toBe(true);
  }, 60000);

  it("stands on the floor on two feet, its neck where the garment's neck point is", () => {
    const { surface: { positions, parts } } = buildMannequin({ measurements, mannequin: settings("body", gender) });
    for (const leg of ["legLeft", "legRight"]) {
      const heights = parts.flatMap((part, v) => (part === leg ? [positions[v * 3 + 1]] : []));
      expect(Math.abs(Math.min(...heights))).toBeLessThan(0.02);
    }
    expect(Math.max(...positions.filter((_, i) => i % 3 === 1))).toBeGreaterThan(VIEWER.neckY + 0.15);
  }, 60000);
});

describe("female form", () => {
  const request = { measurements, mannequin: settings("form", "female", "torso") };
  const { mannequin: { surface, landmarks }, field } = clothFormOf(request);
  const { frontAt } = surfaceProbe(surface);
  const bustX = Array.from({ length: 13 }, (_, k) => 0.03 + k * 0.007).reduce((best, x) => (frontAt(x, landmarks.bustY) > frontAt(best, landmarks.bustY) ? x : best));

  it("has a bust that stands forward of the chest wall between the breasts, and narrower shoulders than the male form", () => {
    expect(frontAt(bustX, landmarks.bustY)).toBeGreaterThan(frontAt(0, landmarks.bustY) + 0.01);
    const male = buildMannequin({ measurements, mannequin: settings("form", "male", "torso") });
    const female = buildMannequin(request);
    expect(female.arms[1].joint.x).toBeLessThan(male.arms[1].joint.x);
  }, 60000);

  it("pushes cloth off the bust along its surface, not sideways", () => {
    // Inside the breast, at its fullest point: comes out in front of it.
    const inside = Float64Array.of(bustX, landmarks.bustY, frontAt(bustX, landmarks.bustY) - 0.005);
    expect(pushOffBody(inside, 0, field)).toBe(true);
    expect(inside[2]).toBeGreaterThan(frontAt(bustX, landmarks.bustY));
    // On the upper slope of the breast: the push leans upward, the way the surface faces.
    const slopeY = landmarks.bustY + 0.05;
    const slope = Float64Array.of(bustX, slopeY, frontAt(bustX, slopeY) - 0.003);
    expect(pushOffBody(slope, 0, field)).toBe(true);
    expect(slope[1]).toBeGreaterThan(slopeY);
  });
});
