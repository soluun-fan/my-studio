import { describe, expect, it } from "vitest";
import { DRAPE_SUBSTEP } from "@/lib/constants";
import { DEEL_DEMO_INPUT } from "@/lib/deel/deelDemoInput";
import { deelInputOf } from "@/lib/deel/deelInputOf";
import { draftDeel } from "@/lib/deel/draftDeel";
import { deelSpecOf } from "@/lib/deel/deelSpecOf";
import { settleGarment } from "@/lib/garment/settleGarment";
import { sewnGarmentOf } from "@/lib/garment/sewnGarmentOf";
import { wearerOf } from "@/lib/garment/wearerOf";
import type { FabricId } from "@/types/fabric";
import type { MannequinSettings } from "@/types/garment3d";
import type { Point } from "@/types/pattern";
import { garmentCrossings } from "./garmentCrossings";

const FORM: MannequinSettings = { kind: "form", gender: "female", display: "shoulders", pose: "relaxed" };
const WOMAN: MannequinSettings = { kind: "body", gender: "female", display: "full", pose: "relaxed" };
const CASES: [FabricId, string, MannequinSettings][] = [
  ["jersey", "a dress form", FORM],
  ["satin", "a woman", WOMAN],
];

// The CLO plan, stage 6 (docs/research/clo3d-plan.md): the deel goes through the same engine as every other garment.
describe.each(CASES)("deel in %s on %s", (fabric, _, mannequin) => {
  const spec = deelSpecOf(DEEL_DEMO_INPUT, 76);
  const { cut, loose, design, arranged } = sewnGarmentOf(spec, wearerOf(spec, mannequin));
  const { mesh, positions: p, state } = settleGarment({ spec, fabric, mannequin });
  const pieceIndex = (key: string) => design.pieces.findIndex((piece) => piece.key === key);
  /** The sewn particle of a piece nearest a pattern point (m). */
  const particleAt = (key: string, target: Point) => {
    const { points, particleOf } = cut.panels[pieceIndex(key)];
    const local = points.reduce((best, point, k) => (Math.hypot(point.x - target.x, point.y - target.y) < Math.hypot(points[best].x - target.x, points[best].y - target.y) ? k : best), 0);
    return particleOf[local];
  };
  const edgeParticles = (key: string, edge: string) => {
    const k = pieceIndex(key);
    return cut.edges[k][edge].slice(1, -1).map((local) => cut.panels[k].particleOf[local]);
  };

  it("is drawn together by its threads: every seam and the button are closed before they are sewn", () => {
    const { a, b } = cut.threads;
    const open = Array.from(a, (from, s) => Math.hypot(...[0, 1, 2].map((axis) => loose[from * 3 + axis] - loose[b[s] * 3 + axis])));
    expect(Math.max(...open)).toBeLessThan(0.012);
  });

  it("starts as flat cloth wrapped round trunk and arms, unstretched", () => {
    cut.panels.forEach(({ points, triangles }, k) => {
      for (let t = 0; t < triangles.length; t += 3) {
        const [i, j] = [triangles[t], triangles[t + 1]], [u, v] = [(cut.first[k] + i) * 3, (cut.first[k] + j) * 3];
        const wrapped = Math.hypot(arranged[u] - arranged[v], arranged[u + 1] - arranged[v + 1], arranged[u + 2] - arranged[v + 2]);
        expect(wrapped / Math.hypot(points[i].x - points[j].x, points[i].y - points[j].y)).toBeCloseTo(1, 1);
      }
    });
  });

  it("comes to rest without passing through itself", () => {
    expect(garmentCrossings(p, mesh.triangles)).toBe(0);
    expect(p.reduce((most, value, i) => Math.max(most, Math.abs(value - state.previous[i]) / DRAPE_SUBSTEP), 0)).toBeLessThan(0.5);
  });

  it("keeps the outer front over the inner front across the right chest", () => {
    const where = { x: -0.08, y: 0.25 };
    const outer = particleAt("deelOuterFront", where), inner = particleAt("deelInnerFront", where);
    expect(p[outer * 3 + 2]).toBeGreaterThan(p[inner * 3 + 2]);
  });

  // D-83: the collar's knot button closes the neck at the centre front, and the outer front's edge lies over the inner front all
  // along the энгэр, so the opening reads as an edge (DT11 p.112 Fig. 2.1.27 Б).
  const draft = draftDeel(deelInputOf(spec));
  const metres = ({ x, y }: Point, side = -1) => ({ x: (side * x) / 1000, y: y / 1000 });
  const apart = (a: number, b: number) => Math.hypot(...[0, 1, 2].map((axis) => p[a * 3 + axis] - p[b * 3 + axis]));

  it("closes its neck at the centre front: the collar's ends and both fronts' necks meet", () => {
    const F = metres(draft.frontNeck.at(-1)!);
    expect(apart(particleAt("deelOuterFront", F), particleAt("deelInnerFront", F))).toBeLessThan(0.01);
    const top = metres(draft.collar.front.at(-1)!);
    expect(apart(particleAt("deelCollar", top), particleAt("deelCollar", { x: -top.x, y: top.y }))).toBeLessThan(0.035);
  });

  it("laps the outer front over the inner front all along the энгэр", () => {
    const inside = draft.enger.slice(2, -2).map((point) => ({ x: -point.x / 1000 + 0.01, y: point.y / 1000 }));
    const over = inside.filter((at) => p[particleAt("deelOuterFront", at) * 3 + 2] > p[particleAt("deelInnerFront", at) * 3 + 2]);
    expect(over.length / inside.length).toBeGreaterThanOrEqual(0.9);
  });

  it("has no seam where the cloth only folds: one ply over the shoulder, two in the side seam", () => {
    for (const v of edgeParticles("deelBack", "shoulderLeft")) expect(mesh.layers[v]).toBe(1);
    for (const v of edgeParticles("deelBack", "sideLeft")) expect(mesh.layers[v]).toBe(2);
  });

  it("keeps its collar at the neck", () => {
    const collar = pieceIndex("deelCollar");
    const { points, particleOf } = cut.panels[collar];
    const height = (at: (local: number) => number) => points.reduce((sum, __, local) => sum + at(local), 0) / points.length;
    const worn = height((local) => p[particleOf[local] * 3 + 1]), put = height((local) => arranged[(cut.first[collar] + local) * 3 + 1]);
    expect(Math.abs(worn - put)).toBeLessThan(0.06);
  });
}, 600000);
