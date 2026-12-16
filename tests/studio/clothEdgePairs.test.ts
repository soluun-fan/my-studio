import { describe, expect, it } from "vitest";
import { clothEdgePairs } from "@/app/(main)/studio/_features/clothEdgePairs";

const sorted = (pairs: number[]) => Array.from({ length: pairs.length / 2 }, (_, k) => [pairs[k * 2], pairs[k * 2 + 1]].sort((a, b) => a - b).join("-")).sort();

describe("clothEdgePairs", () => {
  // A square of two triangles: 0-1-2 and 0-2-3; the diagonal 0-2 is inside.
  const square = [0, 1, 2, 0, 2, 3];

  it("finds the outline: edges of one triangle only, never the inside diagonal", () => {
    expect(sorted(clothEdgePairs(square, []).outline)).toEqual(["0-1", "0-3", "1-2", "2-3"]);
  });

  it("keeps as seams the outline edges that are not free, whichever way a free edge is written", () => {
    const { seams } = clothEdgePairs(square, [1, 0, 2, 3]);
    expect(sorted(seams)).toEqual(["0-3", "1-2"]);
  });

  it("has no seams on a piece sewn to nothing", () => {
    expect(clothEdgePairs(square, [0, 1, 1, 2, 2, 3, 3, 0]).seams).toEqual([]);
  });
});
