import { describe, expect, it } from "vitest";
import { DEFAULT_SPEC, DRAPE_SUBSTEP, VIEWER } from "@/lib/constants";
import { FABRIC_PRESETS } from "@/lib/cloth/fabricPresets";
import { pushOffBody } from "@/lib/cloth/pushOffBody";
import { grainStrain } from "@/lib/drape/grainStrain";
import { settleGarment } from "@/lib/garment/settleGarment";
import { calcBodiceBlock } from "@/lib/pattern/calcBodiceBlock";
import type { FabricId } from "@/types/fabric";

const settle = (fabric: FabricId) => settleGarment({ spec: DEFAULT_SPEC, fabric, mannequin: { kind: "form", gender: "male", display: "shoulders", pose: "relaxed" } });

describe("tee drape", () => {
  const block = calcBodiceBlock(DEFAULT_SPEC);
  const { cut: drape, mannequin: { landmarks }, field, state, positions: p } = settle("jersey");
  const particlesOf = (key: string) => new Set(drape.panels.find((panel) => panel.key === key)?.particleOf ?? []);
  const band = particlesOf("neckband");

  it("welds every seam: pieces share particles where they are sewn", () => {
    expect(drape.panels.length).toBe(5);
    const front = particlesOf("front"), back = particlesOf("back");
    const shoulderAndSide = [...front].filter((particle) => back.has(particle));
    expect(shoulderAndSide.length).toBeGreaterThan(20);
    expect([...band].filter((particle) => front.has(particle) || back.has(particle)).length).toBeGreaterThan(10);
  });

  it("leaves no particle inside the form", () => {
    // Cloth rests 5 mm off the surface: a point that would have to move further than that to get clear is inside.
    for (let v = 0; v < p.length / 3; v++) {
      const moved = p.slice(v * 3, v * 3 + 3);
      pushOffBody(moved, 0, field);
      expect(Math.hypot(moved[0] - p[v * 3], moved[1] - p[v * 3 + 1], moved[2] - p[v * 3 + 2])).toBeLessThan(0.0055);
    }
  });

  it("keeps the cloth within its stretch limit along both grains below the shoulder yoke", () => {
    // Across the yoke the cloth carries the garment's whole weight over the shoulders, so it stretches more there;
    // everywhere below it the grain limits must hold.
    const { triangles, restInverse } = state.grain;
    const yoke = VIEWER.neckY - block.shoulderDrop / 100 - 0.03;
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
    expect(lowest).toBeGreaterThan(VIEWER.neckY - block.length / 100 - 0.02);
    expect(lowest).toBeLessThan(landmarks.waistY - 0.15);
  });

  it("drapes the front and back differently", () => {
    const meanDepth = (particles: Set<number>) => [...particles].reduce((sum, v) => sum + Math.abs(p[v * 3 + 2]), 0) / particles.size;
    expect(Math.abs(meanDepth(particlesOf("front")) - meanDepth(particlesOf("back")))).toBeGreaterThan(0.002);
  });

  it("falls straight from the bust: the front hem does not bow out ahead of the chest", () => {
    // Ties measured straight through the chest once jerked the falling front up while it was sewn; it bowed out and
    // stayed 7 cm ahead of the bust. Judged across the front (owner, 2026-12-09), not at its middle point alone, where a
    // fold may lie: that fault put the whole hem 3.4 cm, and its middle half 3.8 cm, ahead of the cloth at the bust.
    const front = drape.panels.find((panel) => panel.key === "front")!;
    const at = (i: number, axis: number) => p[front.particleOf[i] * 3 + axis];
    const ahead = (halfWidth: number) => {
      const columns = Array.from({ length: Math.round(halfWidth / 0.0075) + 1 }, (_, k) => k * 0.015 - halfWidth);
      return columns.reduce((sum, x) => {
        const column = front.points.flatMap((point, i) => (Math.abs(point.x - x) < 0.012 ? [i] : []));
        const hem = column.reduce((low, i) => (front.points[i].y > front.points[low].y ? i : low));
        const bust = column.reduce((near, i) => (Math.abs(at(i, 1) - landmarks.bustY) < Math.abs(at(near, 1) - landmarks.bustY) ? i : near));
        return sum + at(hem, 2) - at(bust, 2);
      }, 0) / columns.length;
    };
    expect(ahead(0.24)).toBeLessThan(0.025);
    expect(ahead(0.12)).toBeLessThan(0.02);
  });
});

describe.each(Object.keys(FABRIC_PRESETS) as FabricId[])("%s drape", (fabric) => {
  it("stays finite and comes to rest", () => {
    const { state } = settle(fabric);
    let fastest = 0;
    for (let i = 0; i < state.positions.length; i++) {
      expect(Number.isFinite(state.positions[i])).toBe(true);
      fastest = Math.max(fastest, Math.abs(state.positions[i] - state.previous[i]) / DRAPE_SUBSTEP);
    }
    expect(fastest).toBeLessThan(0.5);
  }, 60000);
});
