import { describe, expect, it } from "vitest";
import { Vector3 } from "three";
import { DEFAULT_SPEC, STYLE_PRESETS } from "@/lib/constants";
import { createClothState } from "@/lib/cloth/createClothState";
import { projectBodyCollision } from "@/lib/cloth/projectBodyCollision";
import { stepCloth } from "@/lib/cloth/stepCloth";
import { updateClothSurfaces } from "@/lib/cloth/updateClothSurfaces";
import { draftPattern } from "@/lib/pattern/draftPattern";
import { bodyProfile } from "@/app/(main)/studio/_features/bodyProfile";
import { buildGarmentGeometry } from "@/app/(main)/studio/_features/buildGarmentGeometry";
import { createGarmentCloth } from "@/app/(main)/studio/_features/createGarmentCloth";
import { ellipseDepth } from "@/app/(main)/studio/_features/ellipseDepth";
import { torsoEllipseAt } from "@/app/(main)/studio/_features/torsoEllipseAt";

const body = bodyProfile(DEFAULT_SPEC.measurements, 0.6);

describe("cloth physics", () => {
  it("projects penetration out of the actual body loft, including its centre", () => {
    for (const y of [body.hemY, body.waistY, body.armpitY, body.shoulderY]) {
      const p = new Float64Array([0, y, 0]);
      expect(projectBodyCollision(p, 0, body)).toBe(true);
      expect(p[2]).toBeCloseTo(ellipseDepth(torsoEllipseAt(body, y), 1) + 0.003, 8);
      expect(p[1]).toBe(y);
    }
    const outside = new Float64Array([1, body.waistY, 1]);
    expect(projectBodyCollision(outside, 0, body)).toBe(false);
    expect([...outside]).toEqual([1, body.waistY, 1]);
  });

  it("falls under gravity while its support stays fixed and its length is bounded", () => {
    const points = Array.from({ length: 54 }, (_, i) => {
      const row = Math.floor(i / 6), angle = i % 6 / 6 * Math.PI * 2;
      return new Vector3(1 + row * 0.04, 1.2 + Math.cos(angle) * 0.03, Math.sin(angle) * 0.03);
    });
    const state = createClothState(points, [{ start: 0, rows: 8, columns: 6 }]);
    for (let i = 0; i < 240; i++) stepCloth(state, body);
    expect([...state.positions.slice(0, 18)]).toEqual([...state.rest.slice(0, 18)]);
    expect(state.positions[49 * 3 + 1]).toBeLessThan(state.rest[49 * 3 + 1] - 0.02);
    for (const constraint of state.constraints.filter(c => c.unilateral)) {
      const a = new Vector3().fromArray(state.positions, constraint.a * 3);
      const b = new Vector3().fromArray(state.positions, constraint.b * 3);
      expect(a.distanceTo(b)).toBeLessThan(constraint.rest * 1.02);
    }
  });
});

describe.each(STYLE_PRESETS)("$slug garment", ({ spec }) => {
  it("settles without NaNs, body penetration, moving supports, or changing the flat pattern", () => {
    const garment = buildGarmentGeometry(spec, draftPattern(spec));
    const form = bodyProfile(spec.measurements, garment.profile.hemY - 0.12);
    const cloth = createGarmentCloth(garment.parts, garment.profile);
    const flat = garment.parts.map(p => Array.from(p.geometry.morphAttributes.position![0].array));
    for (let i = 0; i < 360; i++) stepCloth(cloth.state, form);
    updateClothSurfaces(cloth.state, cloth.surfaces, form);
    const { positions, rest, inverseMass } = cloth.state;
    for (let vertex = 0; vertex < inverseMass.length; vertex++) {
      const i = vertex * 3;
      expect(Number.isFinite(positions[i] + positions[i + 1] + positions[i + 2])).toBe(true);
      if (inverseMass[vertex] === 0 && !cloth.state.attachments.some(a => a.vertex === vertex)) expect([...positions.slice(i, i + 3)]).toEqual([...rest.slice(i, i + 3)]);
      else {
        const y = positions[i + 1];
        if (y >= form.hemY && y <= form.neckY) {
          const ellipse = torsoEllipseAt(form, y);
          expect(Math.hypot(positions[i] / ellipse.a, positions[i + 2] / ellipseDepth(ellipse, positions[i + 2]))).toBeGreaterThanOrEqual(1);
        }
      }
    }
    garment.parts.forEach((part, i) => {
      expect(Array.from(part.geometry.morphAttributes.position![0].array)).toEqual(flat[i]);
      expect(Array.from(part.geometry.getAttribute("normal").array).every(Number.isFinite)).toBe(true);
      part.geometry.dispose();
    });
  }, 20000);
});
