import { BufferGeometry, Float32BufferAttribute } from "three";
import { describe, expect, it } from "vitest";
import { DISPLAY_FIGURES } from "@/app/(main)/studio/_features/displayFigures";
import { evenBustShading } from "@/app/(main)/studio/_features/evenBustShading";
import { mannequinSeams } from "@/app/(main)/studio/_features/mannequinSeams";
import { mannequinSettingsSchema } from "@/app/(main)/studio/_features/mannequinSettingsSchema";
import { standOf } from "@/app/(main)/studio/_features/standOf";
import { DEFAULT_SPEC } from "@/lib/constants";
import { wearerOf } from "@/lib/garment/wearerOf";
import { buildMannequin } from "@/lib/mannequin/buildMannequin";
import { meshOfMannequin } from "@/lib/mannequin/meshOfMannequin";
import type { MannequinSettings } from "@/types/garment3d";

// A woman starts as a shop-window display mannequin (2026-12-15: the owner's photo of slim white mannequins on steel stands).

const settings: MannequinSettings = { kind: "body", gender: "female", display: "full", pose: "relaxed", ...DISPLAY_FIGURES.female };
const mesh = meshOfMannequin(buildMannequin(wearerOf(DEFAULT_SPEC, settings)));
const lowest = mesh.position.filter((_, i) => i % 3 === 1).reduce((low, y) => Math.min(low, y), Infinity);

describe("display mannequin (female)", () => {
  it("is slim and tall: a size the avatar editor allows, measured so on the body", () => {
    expect(mannequinSettingsSchema.safeParse(settings).success).toBe(true);
    const { bust, waist, hip } = DISPLAY_FIGURES.female.girths;
    expect(waist / hip).toBeLessThan(0.72);
    expect(Math.abs(mesh.measures.waist - waist)).toBeLessThan(2);
    expect(Math.abs(mesh.measures.bust - bust)).toBeLessThan(2);
    expect(mesh.measures.height).toBeGreaterThan(174);
  }, 60_000);

  it("stands on a plate under its feet, with a rod rising from the plate into the calf", () => {
    const stand = standOf(mesh, lowest)!;
    expect(stand).not.toBeNull();
    expect(stand.plate[1]).toBeCloseTo(lowest, 5);
    expect(Math.abs(stand.plate[0])).toBeLessThan(0.1);
    const [, rodY] = stand.rod.middle;
    expect(rodY - stand.rod.length / 2).toBeGreaterThan(lowest - 0.01);
    expect(rodY + stand.rod.length / 2).toBeGreaterThan(lowest + 0.2);
  });

  it("shows its joins: a closed loop round each shoulder, elbow and wrist, and round the hips", () => {
    const seams = mannequinSeams(mesh);
    expect(seams).toHaveLength(7);
    for (const loop of seams) {
      expect(loop.length).toBeGreaterThan(8);
      expect(loop[0].distanceTo(loop[loop.length - 1])).toBe(0);
      for (let k = 1; k < loop.length; k++) expect(loop[k].distanceTo(loop[k - 1])).toBeLessThan(0.05);
    }
  });

  it("is lit evenly at the bust, and nowhere else changes", () => {
    const geometry = new BufferGeometry();
    geometry.setAttribute("position", new Float32BufferAttribute(mesh.position, 3));
    geometry.setIndex(mesh.index);
    geometry.computeVertexNormals();
    const normals = geometry.getAttribute("normal").array as Float32Array, before = normals.slice();
    evenBustShading(mesh, normals);
    let changed = 0;
    for (let v = 0; v < mesh.region.length; v++) {
      if (normals[v * 3] === before[v * 3] && normals[v * 3 + 1] === before[v * 3 + 1] && normals[v * 3 + 2] === before[v * 3 + 2]) continue;
      changed++;
      expect(Math.abs(mesh.position[v * 3 + 1] - mesh.landmarks.bustY)).toBeLessThan(0.1);
      expect(Math.hypot(normals[v * 3], normals[v * 3 + 1], normals[v * 3 + 2])).toBeCloseTo(1, 5);
    }
    expect(changed).toBeGreaterThan(10);
  });
});
