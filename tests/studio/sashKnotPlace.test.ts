import { BufferGeometry, Float32BufferAttribute } from "three";
import { describe, expect, it } from "vitest";
import { sashKnotPlace } from "@/app/(main)/studio/_features/sashKnotPlace";
import { sashEndGeometry } from "@/app/(main)/studio/_features/sashEndGeometry";

/** A ring of sash round (0, 1, 0.1): radius 0.15, 0.08 high, 64 points a row. */
function ring(): BufferGeometry {
  const points: number[] = [];
  for (const y of [0.96, 1.04]) for (let k = 0; k < 64; k++) points.push(0.15 * Math.cos((k / 64) * 2 * Math.PI), y, 0.1 + 0.15 * Math.sin((k / 64) * 2 * Math.PI));
  return new BufferGeometry().setAttribute("position", new Float32BufferAttribute(points, 3));
}
const folds = { isAcrossV: true, from: -0.08, to: 0, plies: 2 };

describe("sashKnotPlace", () => {
  it("ties the knot on the wearer's left (+x), a little forward of the side, on the sash's outside at its middle height", () => {
    const place = sashKnotPlace(ring(), folds)!;
    const [x, y, z] = place.at;
    expect(x).toBeGreaterThan(0.12);
    expect(z).toBeGreaterThan(0.1);
    expect(z - 0.1).toBeLessThan(x);
    expect(y).toBeCloseTo(1, 5);
    expect(Math.hypot(x, z - 0.1)).toBeGreaterThan(0.149);
    expect(place.width).toBeCloseTo(0.08);
  });

  it("faces out from the body and runs round it, both level", () => {
    const { out, along } = sashKnotPlace(ring(), folds)!;
    expect(Math.hypot(...out)).toBeCloseTo(1);
    expect(out[1]).toBe(0);
    expect(along[1]).toBe(0);
    expect(out[0] * along[0] + out[2] * along[2]).toBeCloseTo(0);
  });

  it("has no knot without a sash", () => {
    expect(sashKnotPlace(new BufferGeometry().setAttribute("position", new Float32BufferAttribute([], 3)), folds)).toBeNull();
  });

  it("hangs an end down from the knot, as long as asked, standing off the garment", () => {
    const end = sashEndGeometry(0.08, 0.22, 1).getAttribute("position");
    const ys = Array.from({ length: end.count }, (_, k) => end.getY(k)), zs = Array.from({ length: end.count }, (_, k) => end.getZ(k));
    expect(Math.max(...ys)).toBeCloseTo(0, 5);
    expect(Math.min(...ys)).toBeLessThan(-0.21);
    expect(Math.min(...ys)).toBeGreaterThan(-0.24);
    expect(Math.min(...zs)).toBeGreaterThan(0);
  });
});
