import { Vector3 } from "three";
import { describe, expect, it } from "vitest";
import { DEFAULT_SPEC } from "@/lib/constants";
import { buildMannequin } from "@/lib/mannequin/buildMannequin";
import { headHair } from "@/lib/mannequin/headHair";
import { skullCentre } from "@/lib/mannequin/skullCentre";
import { skullReach } from "@/lib/mannequin/skullReach";

// The heads a body is drawn with (2026-12-09: mannequins that look like real ones). Cloth never meets them.

const bodyOf = (gender: "female" | "male") => buildMannequin({ measurements: DEFAULT_SPEC.measurements, mannequin: { kind: "body", gender, display: "full", pose: "relaxed" } });

describe("drawn heads", () => {
  it("a dress form has none", () => {
    expect(buildMannequin({ measurements: DEFAULT_SPEC.measurements, mannequin: { kind: "form", gender: "female", display: "shoulders", pose: "relaxed" } }).heads).toBeNull();
  }, 60_000);

  for (const gender of ["female", "male"] as const) {
    const { surface, heads } = bodyOf(gender);
    const { face, egg, eyes, bodyIndexCount } = heads!;

    it(`${gender}: the body is drawn up to the neck, and both heads go on from there without a gap`, () => {
      let neckTop = -Infinity;
      for (let i = 0; i < bodyIndexCount; i++) neckTop = Math.max(neckTop, surface.positions[surface.triangles[i] * 3 + 1]);
      for (const head of [face, egg]) {
        let bottom = Infinity;
        for (let i = 0; i < head.shown; i++) bottom = Math.min(bottom, head.position[head.index[i] * 3 + 1]);
        expect(bottom).toBeLessThan(neckTop);
        expect(head.position.every(Number.isFinite)).toBe(true);
      }
    });

    it(`${gender}: a shop mannequin's neck ends inside its egg of a head`, () => {
      const EGG = 49 * 72, eggOnly = { ...egg, index: egg.index.filter((_, i) => { const first = i - (i % 3); return egg.index[first] < EGG && egg.index[first + 1] < EGG && egg.index[first + 2] < EGG; }) };
      const middle = new Vector3();
      for (let v = 0; v < EGG; v++) middle.add(new Vector3().fromArray(egg.position, v * 3));
      const reach = skullReach(eggOnly, middle.multiplyScalar(1 / EGG));
      // The neck's open rim: edges that only one triangle has, above the body.
      const edges = new Map<string, number[]>();
      for (let i = 0; i < egg.index.length; i++) {
        const a = egg.index[i], b = egg.index[i % 3 === 2 ? i - 2 : i + 1], key = `${Math.min(a, b)} ${Math.max(a, b)}`;
        if (a >= EGG) edges.set(key, edges.has(key) ? [] : [a, b]);
      }
      const rim = [...edges.values()].flat().map((v) => new Vector3().fromArray(egg.position, v * 3).sub(middle)), highest = Math.max(...rim.map(({ y }) => y));
      const top = rim.filter(({ y }) => y > highest - 0.07);
      expect(top.length).toBeGreaterThan(20);
      for (const at of top) expect(at.length()).toBeLessThan(reach(at.clone().normalize()));
    });

    it(`${gender}: the eyes look out between the lids, neither startled nor shut`, () => {
      for (const centre of eyes.centres) {
        const eye = new Vector3(...centre), reach = skullReach(face, eye);
        // Straight ahead the eyeball shows; the lid covers it from some way above the middle.
        const isOpen = (degrees: number) => { const up = (degrees * Math.PI) / 180, skin = reach(new Vector3(0, Math.sin(up), Math.cos(up))); return skin === 0 || skin < eyes.radius - 0.001 || skin > eyes.radius + 0.02; };
        expect(isOpen(0)).toBe(true);
        expect(isOpen(35)).toBe(false);
      }
    });

    it(`${gender}: hair lies on the skull and ends in one clean line`, () => {
      const [, y, z] = eyes.centres[0], centre = skullCentre(y, z);
      const { position } = headHair(face, new Vector3(0, y, z), gender), reach = skullReach(face, centre);
      const COLUMNS = 360, HAIRLINE_ROW = 56;
      const height = (row: number, column: number) => { const at = new Vector3().fromArray(position, (row * COLUMNS + (column % COLUMNS)) * 3).sub(centre), far = at.length(); return far - reach(at.normalize()); };
      for (let column = 0; column < COLUMNS; column += 10) {
        expect(height(30, column)).toBeGreaterThan(0.002);
        expect(height(60, column)).toBeLessThan(0);
      }
      // Neighbouring strands end side by side: no steps.
      for (let column = 0; column < COLUMNS; column++) {
        const [a, b, c] = [0, 1, 2].map((next) => new Vector3().fromArray(position, (HAIRLINE_ROW * COLUMNS + ((column + next) % COLUMNS)) * 3));
        const along = c.clone().sub(a).normalize(), off = b.clone().sub(a);
        expect(off.addScaledVector(along, -off.dot(along)).length()).toBeLessThan(0.0015);
        expect(a.distanceTo(c)).toBeLessThan(0.04);
      }
    });
  }
});
