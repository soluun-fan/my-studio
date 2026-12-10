import { describe, expect, it } from "vitest";
import { hashTriangles } from "@/lib/drape/hashTriangles";
import { constructionPiece } from "../garment/constructionPiece";
import { constructionState } from "../garment/constructionState";

describe("collision grid failure recovery", () => {
  it("rejects a diverged triangle before expanding an unbounded grid", () => {
    const piece = constructionPiece("cloth", 0.1, 0.1);
    const { state } = constructionState({ pieces: [piece], seams: [], underarmY: 1.4 });
    expect(() => hashTriangles(state.positions, state.grain.triangles, state.contact)).not.toThrow();
    const corner = state.grain.triangles[0] * 3;
    state.positions.set([1000, 1000, 1000], corner);
    expect(() => hashTriangles(state.positions, state.grain.triangles, state.contact)).toThrow(/collision grid budget/);
  });

  it("rejects nonfinite positions instead of silently losing their collisions", () => {
    const piece = constructionPiece("cloth", 0.1, 0.1);
    const { state } = constructionState({ pieces: [piece], seams: [], underarmY: 1.4 });
    state.positions[state.grain.triangles[0] * 3] = NaN;
    expect(() => hashTriangles(state.positions, state.grain.triangles, state.contact)).toThrow(/not finite/);
  });
});
