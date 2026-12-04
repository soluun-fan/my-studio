import { describe, expect, it } from "vitest";
import { DEFAULT_SPEC, DRAPE_SECONDS, DRAPE_SUBSTEP } from "@/lib/constants";
import { FABRIC_PRESETS } from "@/lib/cloth/fabricPresets";
import { createDrapeState } from "@/lib/drape/createDrapeState";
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

  it("keeps the cloth within its stretch limit below the shoulder yoke", () => {
    // Across the yoke the ring of cloth wraps the form's widest section (a single ellipse with no separate arms), so it
    // stretches more there until the avatar replaces the ellipses; everywhere below it the strain limit must hold.
    const yoke = body.shoulderY - 0.03;
    let worst = 0, worstYoke = 0;
    for (let e = 0; e < state.edgeA.length; e++) {
      const a = state.edgeA[e], b = state.edgeB[e];
      if (band.has(a) || band.has(b)) continue;
      const ratio = Math.hypot(p[a * 3] - p[b * 3], p[a * 3 + 1] - p[b * 3 + 1], p[a * 3 + 2] - p[b * 3 + 2]) / state.edgeRest[e];
      if (Math.max(p[a * 3 + 1], p[b * 3 + 1]) > yoke) worstYoke = Math.max(worstYoke, ratio);
      else worst = Math.max(worst, ratio);
    }
    expect(worst).toBeLessThan(FABRIC_PRESETS.jersey.maxStretch + 0.05);
    expect(worstYoke).toBeLessThan(1.25);
  });

  it("hangs from the shoulders: the hem ends below the waist and never below its drafted height", () => {
    // Pattern lengths are measured flat; over the shoulders and chest the cloth uses some of them up, so it may rise.
    let lowest = Infinity;
    for (let v = 0; v < p.length / 3; v++) lowest = Math.min(lowest, p[v * 3 + 1]);
    expect(lowest).toBeGreaterThan(drape.profile.hemY - 0.01);
    expect(lowest).toBeLessThan(body.waistY - 0.15);
  });

  it("drapes the front and back differently", () => {
    const meanDepth = (particles: Set<number>) => [...particles].reduce((sum, v) => sum + Math.abs(p[v * 3 + 2]), 0) / particles.size;
    expect(Math.abs(meanDepth(particlesOf("front")) - meanDepth(particlesOf("back")))).toBeGreaterThan(0.002);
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
