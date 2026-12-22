import { describe, expect, it } from "vitest";
import { DISPLAY_FIGURES } from "@/app/(main)/studio/_features/displayFigures";
import { tunedFabric } from "@/lib/cloth/tunedFabric";
import { DEFAULT_SPEC, DRAPE_SUBSTEP } from "@/lib/constants";
import { stepDrape } from "@/lib/drape/stepDrape";
import { prepareFall } from "@/lib/garment/prepareFall";
import { sewnGarmentOf } from "@/lib/garment/sewnGarmentOf";
import { wearerOf } from "@/lib/garment/wearerOf";
import { applyGarmentKind } from "@/lib/pattern/applyGarmentKind";
import { SASH_WIDTHS_CM } from "@/lib/pattern/sashWidths";
import type { MannequinSettings } from "@/types/garment3d";
import { coveredShare } from "./coveredShare";

// Owner, 2026-12-22: "often belts are tight but what we have are all loose, they fall off". On the studio's own mannequin, slimmer than the garment.
const SHOP: MannequinSettings = { kind: "body", gender: "female", display: "full", pose: "relaxed", ...DISPLAY_FIGURES.female };
const SECONDS = 0.5;
const mean = (values: number[]) => values.reduce((sum, value) => sum + value, 0) / values.length;

describe.each([["narrow", "deel", { length: 140, sleeve: 76 }], ["narrow", "dress", { length: 130 }], ["wide", "deel", { length: 140, sleeve: 76 }]] as const)("the %s sash of a %s on the shop mannequin", (sashWidth, kind, lengths) => {
  const base = applyGarmentKind(DEFAULT_SPEC, kind);
  const spec = { ...base, style: { ...base.style, hasSash: true, sashWidth }, measurements: { ...base.measurements, ...lengths } };
  const wearer = wearerOf(spec, SHOP), sewn = sewnGarmentOf(spec, wearer);
  const k = sewn.design.pieces.findIndex(({ key }) => key === "sash"), sash = sewn.design.pieces[k], panel = sewn.cut.panels[k];
  /** The sash's points along its lower edge, from one end to the other. */
  const lowest = Math.max(...panel.points.map(({ y }) => y));
  const row = panel.points.map((point, local) => ({ x: point.x, local })).filter(({ local }) => Math.abs(panel.points[local].y - lowest) < 1e-6).sort((a, b) => a.x - b.x).map(({ local }) => local);

  it("stays tied round the waist, outside the garment, level and snug", () => {
    const { mesh, state, formAt } = prepareFall(sewn, sewn.loose, wearer, { main: tunedFabric("satin", undefined) });
    while (state.elapsed < SECONDS) stepDrape(state, formAt(state.elapsed), DRAPE_SUBSTEP);
    const p = state.positions, ring = row.map((local) => panel.particleOf[local] * 3);
    // Seen all round: no part of the garment's body lies over it (sleeves may hang before it), save where the cloth above blouses over its top edge, as a belted deel's does.
    const trunk = new Set(sewn.design.pieces.flatMap((piece, i) => (piece.placement.round === "trunk" ? [...sewn.cut.panels[i].particleOf] : [])));
    const cloth = Array.from({ length: mesh.triangles.length / 3 }, (_, t) => [...mesh.triangles.slice(t * 3, t * 3 + 3)]).filter((corners) => corners.every((corner) => trunk.has(corner))).flat();
    const lowest3 = Array.from(panel.particleOf).filter((_, local) => panel.points[local].y > -0.75 * SASH_WIDTHS_CM[sashWidth] / 100);
    expect(coveredShare(p, lowest3, cloth), "its lower three quarters hidden under the garment").toBeLessThan(0.05);
    expect(coveredShare(p, panel.particleOf, cloth), "hidden under the garment").toBeLessThan(0.1);
    // Goes round the body: some of it in front of, behind and to each side of the body's middle.
    const angles = ring.map((v) => Math.atan2(p[v + 2] - mean(ring.map((u) => p[u + 2])), p[v]));
    const turned = angles.reduce((sum, angle, i) => { const d = angles[(i + 1) % angles.length] - angle; return sum + Math.atan2(Math.sin(d), Math.cos(d)); }, 0);
    expect(Math.abs(turned) / (2 * Math.PI)).toBeCloseTo(1, 1);
    expect(Math.max(...ring.map((v) => p[v])), "left of the body").toBeGreaterThan(0.09);
    expect(Math.min(...ring.map((v) => p[v])), "right of the body").toBeLessThan(-0.09);
    const heights = Array.from(panel.particleOf, (v) => p[v * 3 + 1]);
    expect(Math.abs(sewn.mannequin.landmarks.waistY - mean(heights)), "from the waist").toBeLessThan(0.055);
    expect(Math.max(...heights) - Math.min(...heights), "tilt").toBeLessThan(SASH_WIDTHS_CM[sashWidth] / 100 + 0.06);
    const round = ring.reduce((sum, v, i) => { const u = ring[(i + 1) % ring.length]; return sum + Math.hypot(p[v] - p[u], p[v + 1] - p[u + 1], p[v + 2] - p[u + 2]); }, 0);
    expect(round, "as long as it was tied").toBeLessThan(sash.elasticLength! + 0.04);
  });
}, 300000);
