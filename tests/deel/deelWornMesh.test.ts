import { describe, expect, it } from "vitest";
import { VIEWER } from "@/lib/constants";
import { DEEL_DEMO_INPUT } from "@/lib/deel/deelDemoInput";
import { DEEL_PATTERN_SETTINGS } from "@/lib/deel/deelPatternSettings";
import { draftDeel } from "@/lib/deel/draftDeel";
import { deelWornMesh } from "@/lib/deel/fitting/deelWornMesh";
import { buildMannequin } from "@/lib/mannequin/buildMannequin";
import { meshOfMannequin } from "@/lib/mannequin/meshOfMannequin";
import type { PlainMesh } from "@/types/deelFitting";

const { measurements: m } = DEEL_DEMO_INPUT;
const mannequin = meshOfMannequin(
  buildMannequin({
    measurements: { chest: m.bust, waist: 76, hip: m.hip, length: m.length, sleeve: 60 },
    mannequin: { kind: "body", gender: "female", display: "full", pose: "relaxed", height: 165 },
  }),
);
const draft = draftDeel(DEEL_DEMO_INPUT);
const design = { hemFlare: null, cuffBand: true, collar: true };
const worn = deelWornMesh(draft, mannequin, design, m.sleeve, m.neck);
const ys = (mesh: PlainMesh) => mesh.positions.filter((_, i) => i % 3 === 1);

describe("the deel worn on the mannequin (parametric preview)", () => {
  it("is finite and closed into triangles", () => {
    for (const mesh of [worn.body, ...worn.sleeves, ...worn.cuffs, worn.collar!]) {
      expect(mesh.positions.every(Number.isFinite)).toBe(true);
      expect(mesh.indices.length % 3).toBe(0);
      expect(Math.max(...mesh.indices)).toBeLessThan(mesh.positions.length / 3);
    }
  });

  it("hangs from the neck to the drafted length, in the mannequin's metres", () => {
    expect(Math.max(...ys(worn.body))).toBeCloseTo(VIEWER.neckY, 1);
    expect(Math.min(...ys(worn.body))).toBeCloseTo(VIEWER.neckY - draft.points.B.y / 1000, 1);
  });

  it("keeps the cloth outside the trunk at every ring", () => {
    const trunk: number[] = [];
    mannequin.region.forEach((r, i) => {
      if (!mannequin.regions[r].startsWith("arm")) trunk.push(...mannequin.position.slice(i * 3, i * 3 + 3));
    });
    const p = worn.body.positions;
    const count = DEEL_PATTERN_SETTINGS.fitting.segments;
    for (let ring = 0; ring < p.length / 3 / count; ring++) {
      const y = p[ring * count * 3 + 1];
      const halfWidth = Math.max(...Array.from({ length: count }, (_, k) => Math.abs(p[(ring * count + k) * 3])));
      const bodyHalf = Math.max(0, ...trunk.filter((_, i) => i % 3 === 0 && Math.abs(trunk[i + 1] - y) < 0.005).map(Math.abs));
      expect(halfWidth).toBeGreaterThan(bodyHalf);
    }
  });

  it("cuts each sleeve in one with the body: it starts beside the neck, not at a seam on the shoulder", () => {
    worn.sleeves.forEach((sleeve, i) => {
      const inner = Math.min(...sleeve.positions.filter((_, k) => k % 3 === 0).map(Math.abs));
      expect(inner).toBeLessThan(Math.abs(mannequin.arms[i].joint[0]) / 2);
      expect(Math.max(...ys(sleeve))).toBeLessThan(VIEWER.neckY);
    });
  });

  it("puts a sleeve on each arm, reaching past the wrist, and widens with the measurements", () => {
    expect(worn.sleeves).toHaveLength(2);
    worn.sleeves.forEach((sleeve, i) => {
      const xs = sleeve.positions.filter((_, k) => k % 3 === 0);
      expect(Math.sign(xs.reduce((a, b) => a + b, 0))).toBe(Math.sign(mannequin.arms[i].wrist[0]));
      expect(Math.min(...ys(sleeve))).toBeLessThan(mannequin.arms[i].wrist[1]);
    });
    const wider = deelWornMesh(draftDeel({ ...DEEL_DEMO_INPUT, measurements: { ...m, bust: m.bust + 16 } }), mannequin, design, m.sleeve, m.neck);
    const span = (mesh: PlainMesh) => Math.max(...mesh.positions.filter((_, i) => i % 3 === 0));
    expect(span(wider.body)).toBeGreaterThan(span(worn.body));
  });
});
