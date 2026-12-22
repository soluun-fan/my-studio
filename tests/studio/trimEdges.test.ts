import { describe, expect, it } from "vitest";
import { clothGeometry } from "@/app/(main)/studio/_features/clothGeometry";
import { freeEdgeSegments } from "@/app/(main)/studio/_features/freeEdgeSegments";

describe("a deel's edging in 3D", () => {
  it("follows the piece's free edges in its flat layout, and nothing sewn", () => {
    // A square of cloth, 1 m: only its foot (0 → 1) is free, the other edges are sewn.
    const uv = [0, 0, 1, 0, 1, 1, 0, 1];
    const geometry = clothGeometry({ uv, index: [0, 1, 2, 0, 2, 3], trim: { lines: new Array(16).fill(0), freeEdges: [0, 1] } });
    expect(freeEdgeSegments(geometry)).toEqual([[0, 0, 1, 0]]);
  });
});
