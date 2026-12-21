import { describe, expect, it } from "vitest";
import { DISPLAY_FIGURES } from "@/app/(main)/studio/_features/displayFigures";
import { tunedFabric } from "@/lib/cloth/tunedFabric";
import { DEFAULT_SPEC, DRAPE_SUBSTEP } from "@/lib/constants";
import { stepDrape } from "@/lib/drape/stepDrape";
import { prepareFall } from "@/lib/garment/prepareFall";
import { sewnGarmentOf } from "@/lib/garment/sewnGarmentOf";
import { wearerOf } from "@/lib/garment/wearerOf";
import { applyGarmentKind } from "@/lib/pattern/applyGarmentKind";
import type { MannequinSettings } from "@/types/garment3d";

// Owner, 2026-12-22: "often belts are tight but what we have are all loose, they fall off". On the studio's own mannequin, slimmer than the garment.
const SHOP: MannequinSettings = { kind: "body", gender: "female", display: "full", pose: "relaxed", ...DISPLAY_FIGURES.female };
const SECONDS = 0.5;
const mean = (values: number[]) => values.reduce((sum, value) => sum + value, 0) / values.length;

describe.each([["deel" as const, { length: 140, sleeve: 76 }], ["dress" as const, { length: 130 }]])("the sash of a %s on the shop mannequin", (kind, lengths) => {
  const base = applyGarmentKind(DEFAULT_SPEC, kind);
  const spec = { ...base, style: { ...base.style, hasSash: true }, measurements: { ...base.measurements, ...lengths } };
  const wearer = wearerOf(spec, SHOP), sewn = sewnGarmentOf(spec, wearer);
  const k = sewn.design.pieces.findIndex(({ key }) => key === "sash"), sash = sewn.design.pieces[k], panel = sewn.cut.panels[k];
  /** The sash's points along its lower edge, from one end to the other. */
  const lowest = Math.max(...panel.points.map(({ y }) => y));
  const row = panel.points.map((point, local) => ({ x: point.x, local })).filter(({ local }) => Math.abs(panel.points[local].y - lowest) < 1e-6).sort((a, b) => a.x - b.x).map(({ local }) => local);

  it("is laid right round the body, its ends together", () => {
    const at = (local: number) => [0, 1, 2].map((axis) => sewn.arranged[(sewn.cut.first[k] + local) * 3 + axis]);
    const [start, end] = [at(row[0]), at(row[row.length - 1])];
    expect(Math.hypot(...start.map((value, axis) => value - end[axis]))).toBeLessThan(0.05);
  });

  it("stays tied round the waist, level and snug", () => {
    const { state, formAt } = prepareFall(sewn, sewn.loose, wearer, { main: tunedFabric("satin", undefined) });
    while (state.elapsed < SECONDS) stepDrape(state, formAt(state.elapsed), DRAPE_SUBSTEP);
    const p = state.positions, ring = row.map((local) => panel.particleOf[local] * 3);
    // Goes round the body: some of it in front of, behind and to each side of the body's middle.
    const angles = ring.map((v) => Math.atan2(p[v + 2] - mean(ring.map((u) => p[u + 2])), p[v]));
    const turned = angles.reduce((sum, angle, i) => { const d = angles[(i + 1) % angles.length] - angle; return sum + Math.atan2(Math.sin(d), Math.cos(d)); }, 0);
    expect(Math.abs(turned) / (2 * Math.PI)).toBeCloseTo(1, 1);
    expect(Math.max(...ring.map((v) => p[v])), "left of the body").toBeGreaterThan(0.09);
    expect(Math.min(...ring.map((v) => p[v])), "right of the body").toBeLessThan(-0.09);
    const heights = Array.from(panel.particleOf, (v) => p[v * 3 + 1]);
    expect(Math.abs(sewn.mannequin.landmarks.waistY - mean(heights)), "from the waist").toBeLessThan(0.055);
    expect(Math.max(...heights) - Math.min(...heights), "tilt, its own 4 cm height included").toBeLessThan(0.1);
    const round = ring.reduce((sum, v, i) => { const u = ring[(i + 1) % ring.length]; return sum + Math.hypot(p[v] - p[u], p[v + 1] - p[u + 1], p[v + 2] - p[u + 2]); }, 0);
    expect(round, "as long as it was tied").toBeLessThan(sash.elasticLength! + 0.04);
  });
}, 300000);
