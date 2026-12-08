import { describe, expect, it } from "vitest";
import { FABRIC_PRESETS } from "@/lib/cloth/fabricPresets";
import { createDrapeState } from "@/lib/drape/createDrapeState";
import { stepDrape } from "@/lib/drape/stepDrape";
import { solveHinge } from "@/lib/drape/solveHinge";
import { clothOf } from "@/lib/garment/clothOf";
import type { GarmentDesign } from "@/types/garment";
import { constructionPiece } from "./constructionPiece";
import { constructionState } from "./constructionState";

const AIR = { field: null, limbs: [], holdsSleeves: false };

describe("internal construction", () => {
  it("closes an internal diamond dart while retaining its cloth, and holds it after exterior sewing", () => {
    const piece = constructionPiece("bodice", 0.3, 0.4);
    piece.darts = [{
      name: "waist", angle: Math.PI * 0.95,
      a: [{ x: 0.15, y: 0.08 }, { x: 0.13, y: 0.2 }, { x: 0.15, y: 0.32 }],
      b: [{ x: 0.15, y: 0.08 }, { x: 0.17, y: 0.2 }, { x: 0.15, y: 0.32 }],
    }];
    const design: GarmentDesign = { pieces: [piece], seams: [], underarmY: 1.4 };
    const { cut, state } = constructionState(design);
    const panel = cut.panels[0];
    let area = 0;
    for (let i = 0; i < panel.triangles.length; i += 3) {
      const [a, b, c] = [0, 1, 2].map((offset) => panel.points[panel.triangles[i + offset]]);
      area += Math.abs((b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x)) / 2;
    }
    expect(area).toBeCloseTo(0.12, 8);
    const opening = (positions: Float64Array, a: Uint32Array, b: Uint32Array) => Math.max(...Array.from(a, (from, i) =>
      Math.hypot(...[0, 1, 2].map((axis) => positions[from * 3 + axis] - positions[b[i] * 3 + axis]))));
    expect(opening(state.positions, cut.threads.a, cut.threads.b)).toBeGreaterThan(0.03);
    for (let i = 0; i < 1080; i++) stepDrape(state, AIR, 1 / 720);
    expect(opening(state.positions, cut.threads.a, cut.threads.b)).toBeLessThan(0.003);
    const mesh = clothOf(design, cut, state.positions, true);
    expect(mesh.stitches!.a.length).toBeGreaterThan(10);
    const sewn = createDrapeState(mesh, FABRIC_PRESETS.poplin);
    sewn.weight = 0;
    for (let i = 0; i < 360; i++) stepDrape(sewn, AIR, 1 / 720);
    expect(opening(sewn.positions, mesh.stitches!.a, mesh.stitches!.b)).toBeLessThan(0.003);
    expect([...sewn.positions].every(Number.isFinite)).toBe(true);
    expect(Math.max(...sewn.positions.filter((_, i) => i % 3 === 2).map(Math.abs))).toBeGreaterThan(0.005);
  });

  it.each([-Math.PI / 2, Math.PI / 2])("a flat hinge folds towards its signed target %s without changing its edge length", (target) => {
    const positions = new Float64Array([0, 0, 0, 1, 0, 0, 0.5, 0.8, 0, 0.5, -0.8, 0]);
    const inverseMass = new Float64Array([0, 0, 0, 1]);
    for (let i = 0; i < 40; i++) solveHinge(positions, inverseMass, 0, 1, 2, 3, 0, target);
    expect(Math.atan2(positions[11], -positions[10])).toBeCloseTo(target, 5);
    expect(positions.slice(0, 6)).toEqual(new Float64Array([0, 0, 0, 1, 0, 0]));
  });

  it("meshes every pleat fold as shared triangle edges, keeping the full flat area", () => {
    const piece = constructionPiece("pleat", 0.3, 0.3);
    piece.folds = [-1, 1].map((sign) => ({ name: String(sign), points: [{ x: 0.15 + sign * 0.025, y: 0 }, { x: 0.15 + sign * 0.025, y: 0.3 }], angle: sign * 2.8, rigidity: 0.002 }));
    const { state } = constructionState({ pieces: [piece], seams: [], underarmY: 1.4 });
    expect(Array.from(state.hinges.restAngle!).filter((angle) => angle > 0).length).toBe(20);
    expect(Array.from(state.hinges.restAngle!).filter((angle) => angle < 0).length).toBe(20);
    for (let i = 0; i < 720; i++) stepDrape(state, AIR, 1 / 720);
    const depths = state.positions.filter((_, i) => i % 3 === 2);
    expect(Math.max(...depths) - Math.min(...depths)).toBeGreaterThan(0.01);
    expect([...state.positions].every(Number.isFinite)).toBe(true);
  });
});
