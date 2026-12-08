import { describe, expect, it } from "vitest";
import { stepDrape } from "@/lib/drape/stepDrape";
import { polylineLength } from "@/lib/pattern/polylineLength";
import type { GarmentDesign } from "@/types/garment";
import { constructionPiece } from "./constructionPiece";
import { constructionState } from "./constructionState";

describe("a gathered strip held by a real band", () => {
  const band = constructionPiece("band", 0.3, 0.03);
  band.finish = "band";
  band.stay = { stiffness: 50000, stretchLimit: 1.02 };
  band.placement.y = 1.23;
  const strip = constructionPiece("ruffle", 0.75, 0.16);
  const design: GarmentDesign = { pieces: [band, strip], seams: [{ a: ["band", "bottom"], b: ["ruffle", "top"] }], underarmY: 1.4 };
  const { cut, state } = constructionState(design);
  // Both pieces start flat on a horizontal table; only the band's top corners are held in air.
  for (let v = 0; v < state.inverseMass.length; v++) {
    state.positions[v * 3 + 2] = state.positions[v * 3 + 1] - 1.2;
    state.positions[v * 3 + 1] = 1.2;
  }
  state.previous.set(state.positions);
  const top = cut.edges[0].top;
  state.inverseMass[top[0]] = state.inverseMass[top[top.length - 1]] = 0;
  state.weight = 1;
  for (let i = 0; i < 1440; i++) stepDrape(state, { field: null, limbs: [], holdsSleeves: false }, 1 / 720);
  const lengthOf = (a: number, b: number) => Math.hypot(...[0, 1, 2].map((axis) => state.positions[a * 3 + axis] - state.positions[b * 3 + axis]));
  const edge = cut.edges[0].bottom;

  it("matches equal arc fractions of the longer edge to the shorter edge without discarding material", () => {
    const short = cut.panels[0], long = cut.panels[1];
    expect(polylineLength(long.points.filter((_, i) => cut.edges[1].top.includes(i)))).toBeCloseTo(0.75, 6);
    expect(cut.edges[1].top.length).toBe(edge.length);
    for (let i = 0; i < edge.length; i++) {
      const one = short.points[edge[i]], other = long.points[cut.edges[1].top[i]];
      expect(one.x / 0.3).toBeCloseTo(other.x / 0.75, 8);
    }
  });

  it("closes every sewing thread, including along the 2.5:1 gathered edge", () => {
    expect(Math.max(...Array.from(cut.threads.a, (a, i) => lengthOf(a, cut.threads.b[i])))).toBeLessThan(0.003);
  });

  it("keeps the band's finished seam within 2% of its own cut length under the ruffle's weight", () => {
    const length = edge.slice(1).reduce((sum, b, i) => sum + lengthOf(edge[i], b), 0);
    expect(length).toBeGreaterThan(0.294);
    expect(length).toBeLessThan(0.306);
  });

  it("spreads the gathered material evenly along the band and forms three-dimensional cloth", () => {
    const spans = edge.slice(1).map((b, i) => lengthOf(edge[i], b));
    const mean = spans.reduce((sum, length) => sum + length, 0) / spans.length;
    expect(Math.max(...spans)).toBeLessThan(mean * 1.2);
    expect(Math.min(...spans)).toBeGreaterThan(mean * 0.8);
    const free = cut.edges[1].bottom.map((local) => cut.first[1] + local);
    const heights = free.map((v) => state.positions[v * 3 + 1]);
    expect(Math.min(...heights)).toBeLessThan(1.1);
    expect([...state.positions].every(Number.isFinite)).toBe(true);
  });
});
