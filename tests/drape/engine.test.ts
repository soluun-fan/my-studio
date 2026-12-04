import { describe, expect, it } from "vitest";
import { meshPolygon } from "@/lib/drape/meshPolygon";
import { solveHinge } from "@/lib/drape/solveHinge";

const hingeAngle = (p: Float64Array) => {
  // Triangles (a=0, b=1, c=2) and (b, a, d=3); a and b on the x axis.
  const nc = Math.atan2(p[8], p[7]);
  const nd = Math.atan2(p[11], p[10]);
  return Math.atan2(Math.sin(nd - nc), Math.cos(nd - nc));
};

describe("drape engine", () => {
  it("meshes a pattern piece with its outline first and every triangle inside", () => {
    const square = [{ x: 0, y: 0 }, { x: 0.2, y: 0 }, { x: 0.2, y: 0.2 }, { x: 0, y: 0.2 }];
    const boundary = square.flatMap((corner, i) => {
      const next = square[(i + 1) % 4];
      return Array.from({ length: 10 }, (_, k) => ({ x: corner.x + ((next.x - corner.x) * k) / 10, y: corner.y + ((next.y - corner.y) * k) / 10 }));
    });
    const { points, triangles } = meshPolygon(boundary, 0.02);
    expect(points.slice(0, boundary.length)).toEqual(boundary);
    let area = 0;
    for (let t = 0; t < triangles.length; t += 3) {
      const [a, b, c] = [points[triangles[t]], points[triangles[t + 1]], points[triangles[t + 2]]];
      area += Math.abs((b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x)) / 2;
    }
    expect(area).toBeCloseTo(0.04, 6);
  });

  it.each([0.6, -0.9, 2.2])("a hinge bent by %s rad straightens toward flat", (bent) => {
    // Edge along x; c on one side (in the yz plane), d on the other, bent by `bent`.
    const p = new Float64Array([0, 0, 0, 1, 0, 0, 0.5, 0.8, 0, 0.5, -0.8 * Math.cos(bent), -0.8 * Math.sin(bent)]);
    const before = Math.abs(Math.PI - Math.abs(hingeAngle(p)));
    for (let i = 0; i < 10; i++) solveHinge(p, new Float64Array([1, 1, 1, 1]), 0, 1, 2, 3, 0);
    const after = Math.abs(Math.PI - Math.abs(hingeAngle(p)));
    expect(after).toBeLessThan(before * 0.5);
  });
});
