import { describe, expect, it } from "vitest";
import { BufferGeometry, Float32BufferAttribute } from "three";
import { foldShade } from "@/app/(main)/studio/_features/foldShade";

/** A 5 × 5 grid in the x–y plane facing +z, its middle column pushed back by `depth` (a crease seen from the front). */
function grid(depth: number) {
  const points: number[] = [];
  for (let j = 0; j < 5; j++) for (let i = 0; i < 5; i++) points.push(i * 0.015, j * 0.015, i === 2 ? -depth : 0);
  const index: number[] = [];
  for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) {
    const a = j * 5 + i;
    index.push(a, a + 1, a + 6, a, a + 6, a + 5);
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new Float32BufferAttribute(points, 3));
  geometry.setIndex(index);
  geometry.computeVertexNormals();
  foldShade(geometry);
  return (i: number, j: number) => geometry.getAttribute("color").getX(j * 5 + i);
}

describe("fold shading", () => {
  it("leaves flat cloth unshaded and darkens the bottom of a crease", () => {
    expect(grid(0)(2, 2)).toBeCloseTo(1, 6);
    const crease = grid(0.008);
    expect(crease(2, 2)).toBeLessThan(0.95);
    expect(crease(2, 2)).toBeLessThan(crease(0, 2));
  });
});
