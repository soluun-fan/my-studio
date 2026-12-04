import { describe, expect, it } from "vitest";
import { DEFAULT_SPEC } from "@/lib/constants";
import { FABRIC_PRESETS } from "@/lib/cloth/fabricPresets";
import { stepCloth } from "@/lib/cloth/stepCloth";
import { updateClothSurfaces } from "@/lib/cloth/updateClothSurfaces";
import { draftPattern } from "@/lib/pattern/draftPattern";
import type { FabricId } from "@/types/fabric";
import { advanceGarmentCloth } from "@/app/(main)/studio/_features/advanceGarmentCloth";
import { bodyProfile } from "@/app/(main)/studio/_features/bodyProfile";
import { buildGarmentGeometry } from "@/app/(main)/studio/_features/buildGarmentGeometry";
import { createGarmentCloth } from "@/app/(main)/studio/_features/createGarmentCloth";
import { ellipseDepth } from "@/app/(main)/studio/_features/ellipseDepth";
import { torsoEllipseAt } from "@/app/(main)/studio/_features/torsoEllipseAt";

const setup = (material: FabricId = "jersey") => {
  const garment = buildGarmentGeometry(DEFAULT_SPEC, draftPattern(DEFAULT_SPEC));
  const body = bodyProfile(DEFAULT_SPEC.measurements, garment.profile.hemY - 0.12);
  return { garment, body, cloth: createGarmentCloth(garment.parts, garment.profile, material) };
};

describe("fabric previews", () => {
  it.each(Object.keys(FABRIC_PRESETS) as FabricId[])("%s stays finite and the visible mesh clears the form", (material) => {
    const { garment, body, cloth } = setup(material);
    for (let i = 0; i < 600; i++) stepCloth(cloth.state, body);
    updateClothSurfaces(cloth.state, cloth.surfaces, body);
    expect(cloth.state.positions.every(Number.isFinite)).toBe(true);
    for (const surface of cloth.surfaces) {
      const p = surface.geometry.getAttribute("position");
      for (let i = 0; i < p.count; i++) {
        const y = p.getY(i);
        if (y < body.hemY || y >= body.shoulderY) continue;
        const ellipse = torsoEllipseAt(body, y);
        expect(Math.hypot(p.getX(i) / ellipse.a, p.getZ(i) / ellipseDepth(ellipse, p.getZ(i)))).toBeGreaterThan(1);
      }
    }
    garment.parts.forEach(part => part.geometry.dispose());
  }, 20000);

  it("switching away and back starts from the original mesh and thread positions", () => {
    const { garment, body, cloth } = setup();
    const original = cloth.surfaces.map(s => ({ mesh: [...s.rest], threads: s.stitchRest.map(line => line.map(p => p.toArray())) }));
    for (let i = 0; i < 60; i++) stepCloth(cloth.state, body);
    updateClothSurfaces(cloth.state, cloth.surfaces, body);
    const silk = createGarmentCloth(garment.parts, garment.profile, "silk");
    for (let i = 0; i < 60; i++) stepCloth(silk.state, body);
    updateClothSurfaces(silk.state, silk.surfaces, body);
    const reset = createGarmentCloth(garment.parts, garment.profile, "jersey");
    expect([...reset.state.positions]).not.toEqual([...silk.state.positions]);
    reset.surfaces.forEach((surface, i) => {
      expect([...surface.rest]).toEqual(original[i].mesh);
      expect(surface.stitchRest.map(line => line.map(p => p.toArray()))).toEqual(original[i].threads);
    });
    garment.parts.forEach(part => part.geometry.dispose());
  });

  it("keeps fixed-step motion consistent at 30/60 FPS and pauses without catch-up", () => {
    const a = setup(), b = setup();
    for (let i = 0; i < 6; i++) advanceGarmentCloth(a.cloth, a.body, 1 / 30, false);
    for (let i = 0; i < 12; i++) advanceGarmentCloth(b.cloth, b.body, 1 / 60, false);
    expect([...a.cloth.state.positions]).toEqual([...b.cloth.state.positions]);
    const before = [...a.cloth.state.positions];
    advanceGarmentCloth(a.cloth, a.body, 20, true);
    expect([...a.cloth.state.positions]).toEqual(before);
    expect(a.cloth.accumulator).toBe(0);
    const elapsed = a.cloth.elapsed;
    advanceGarmentCloth(a.cloth, a.body, 20, false);
    expect(a.cloth.elapsed - elapsed).toBeLessThanOrEqual(1 / 30 + 1e-8);
    a.garment.parts.concat(b.garment.parts).forEach(part => part.geometry.dispose());
  });
});
