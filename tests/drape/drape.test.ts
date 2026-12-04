import { describe, expect, it } from "vitest";
import { DEFAULT_SPEC, DRAPE_SECONDS, DRAPE_SUBSTEP } from "@/lib/constants";
import { FABRIC_PRESETS } from "@/lib/cloth/fabricPresets";
import { createDrapeState } from "@/lib/drape/createDrapeState";
import { grainStrain } from "@/lib/drape/grainStrain";
import { stepDrape } from "@/lib/drape/stepDrape";
import { draftPattern } from "@/lib/pattern/draftPattern";
import { bodyProfile } from "@/app/(main)/studio/_features/bodyProfile";
import { buildTeeDrape } from "@/app/(main)/studio/_features/buildTeeDrape";
import { ellipseDepth } from "@/app/(main)/studio/_features/ellipseDepth";
import { torsoEllipseAt } from "@/app/(main)/studio/_features/torsoEllipseAt";
import type { FabricId } from "@/types/fabric";

const drape = buildTeeDrape(DEFAULT_SPEC, draftPattern(DEFAULT_SPEC));
const body = bodyProfile(DEFAULT_SPEC.measurements, drape.profile.hemY - 0.12);
const mesh = drape.mesh!;
const particlesOf = (key: string) => new Set(drape.panels.find((panel) => panel.key === key)?.particleOf ?? []);
const band = particlesOf("neckband");

function settle(fabric: FabricId) {
  const state = createDrapeState(mesh, FABRIC_PRESETS[fabric]);
  const steps = Math.round(DRAPE_SECONDS / DRAPE_SUBSTEP);
  for (let step = 0; step < steps; step++) stepDrape(state, body, [], DRAPE_SUBSTEP);
  return state;
}

describe("tee drape", () => {
  const state = settle("jersey");
  const p = state.positions;

  it("welds every seam: pieces share particles where they are sewn", () => {
    expect(drape.panels.length).toBe(5);
    const front = particlesOf("front"), back = particlesOf("back");
    const shoulderAndSide = [...front].filter((particle) => back.has(particle));
    expect(shoulderAndSide.length).toBeGreaterThan(20);
    expect([...band].filter((particle) => front.has(particle) || back.has(particle)).length).toBeGreaterThan(10);
  });

  it("leaves no particle inside the form", () => {
    for (let v = 0; v < p.length / 3; v++) {
      const y = p[v * 3 + 1];
      if (y < body.hemY || y > (body.neckTopY ?? body.neckY)) continue;
      const ellipse = torsoEllipseAt(body, y);
      expect(Math.hypot(p[v * 3] / ellipse.a, p[v * 3 + 2] / ellipseDepth(ellipse, p[v * 3 + 2]))).toBeGreaterThan(0.99);
    }
  });

  it("keeps the cloth within its stretch limit along both grains below the shoulder yoke", () => {
    // Across the yoke the ring of cloth wraps the form's widest section (a single ellipse with no separate arms), so it
    // stretches more there until the avatar replaces the ellipses; everywhere below it the grain limits must hold.
    const { triangles, restInverse } = state.grain;
    const yoke = body.shoulderY - 0.03;
    const { weftLimit, warpLimit } = FABRIC_PRESETS.jersey;
    const wefts: number[] = [], warps: number[] = [];
    let weftYoke = 0;
    for (let t = 0; t < triangles.length / 3; t++) {
      const [i0, i1, i2] = [triangles[t * 3], triangles[t * 3 + 1], triangles[t * 3 + 2]];
      if (band.has(i0) || band.has(i1) || band.has(i2)) continue;
      const [across, along] = grainStrain(p, i0, i1, i2, restInverse, t * 4);
      if (Math.max(p[i0 * 3 + 1], p[i1 * 3 + 1], p[i2 * 3 + 1]) > yoke) { weftYoke = Math.max(weftYoke, across); continue; }
      wefts.push(across);
      warps.push(along);
    }
    // Where the form presses taut cloth (over the chest) single triangles stretch further: bound the 98th percentile.
    const high = (values: number[]) => values.sort((x, y) => x - y)[Math.floor(values.length * 0.98)];
    expect(high(wefts)).toBeLessThan(weftLimit + 0.03);
    expect(high(warps)).toBeLessThan(warpLimit + 0.03);
    expect(Math.max(...warps)).toBeLessThan(1.35);
    expect(weftYoke).toBeLessThan(1.5);
  });

  it("hangs from the shoulders: the hem ends below the waist and no lower than knit stretch allows", () => {
    // Pattern lengths are measured flat; over the shoulders and chest the cloth uses some of them up, so it may rise.
    // Jersey stretches 1–3% under its own weight, so a 70 cm body may hang up to 2 cm below its drafted hem.
    let lowest = Infinity;
    for (let v = 0; v < p.length / 3; v++) lowest = Math.min(lowest, p[v * 3 + 1]);
    expect(lowest).toBeGreaterThan(drape.profile.hemY - 0.02);
    expect(lowest).toBeLessThan(body.waistY - 0.15);
  });

  it("drapes the front and back differently", () => {
    const meanDepth = (particles: Set<number>) => [...particles].reduce((sum, v) => sum + Math.abs(p[v * 3 + 2]), 0) / particles.size;
    expect(Math.abs(meanDepth(particlesOf("front")) - meanDepth(particlesOf("back")))).toBeGreaterThan(0.002);
  });

  it("falls straight from the bust: the front hem does not bow out ahead of the chest", () => {
    // Ties measured straight through the chest once jerked the falling front up while it was sewn; it bowed out and
    // stayed 7 cm ahead of the bust. Knit hangs from the bust point: its hem stays no further forward than the chest.
    const front = drape.panels.find((panel) => panel.key === "front")!;
    const centreHem = front.points.reduce((best, point, i) => (Math.abs(point.x) < 0.008 && point.y > best.y ? { y: point.y, v: front.particleOf[i] } : best), { y: -Infinity, v: -1 });
    expect(p[centreHem.v * 3 + 2]).toBeLessThan(body.chest.b * (body.chest.front ?? 1) + 0.01);
  });
});

describe.each(Object.keys(FABRIC_PRESETS) as FabricId[])("%s drape", (fabric) => {
  it("stays finite and comes to rest", () => {
    const state = settle(fabric);
    let fastest = 0;
    for (let i = 0; i < state.positions.length; i++) {
      expect(Number.isFinite(state.positions[i])).toBe(true);
      fastest = Math.max(fastest, Math.abs(state.positions[i] - state.previous[i]) / DRAPE_SUBSTEP);
    }
    expect(fastest).toBeLessThan(0.5);
  }, 60000);
});
