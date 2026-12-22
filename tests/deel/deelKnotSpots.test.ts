import { describe, expect, it } from "vitest";
import { BufferAttribute, BufferGeometry } from "three";
import { knotsOnCloth } from "@/app/(main)/studio/_features/knotsOnCloth";
import { DEFAULT_SPEC } from "@/lib/constants";
import { deelKnotSpots } from "@/lib/deel/deelKnotSpots";
import { applyGarmentKind } from "@/lib/pattern/applyGarmentKind";

// The deel's knot buttons on the 3D garment (D-74 strips, display places DEEL_KNOT_DISPLAY).
const DEEL = applyGarmentKind(DEFAULT_SPEC, "deel");

describe("deel knot buttons in 3D", () => {
  it("places the drafted six in order: collar, shoulder, underarm, three down the side", () => {
    const spots = deelKnotSpots(DEEL);
    expect(spots.map(({ name }) => name)).toEqual(["collar", "shoulder", "underarm", "side", "side", "side"]);
    // On the wearer's right (x ≤ 0), each lower than the one before, the loop reaching towards the wearer's left.
    for (const [k, { at, loopTo }] of spots.entries()) {
      expect(at.x).toBeLessThanOrEqual(0);
      expect(loopTo.x).toBeGreaterThan(at.x);
      if (k > 0) expect(at.y).toBeGreaterThan(spots[k - 1].at.y);
    }
    // The collar knot at the centre front, the side knots on one line out at the side.
    expect(spots[0].at.x).toBe(0);
    expect(Math.abs(spots[3].at.x)).toBeGreaterThan(0.15);
  });

  it("shows none when a photo showed none, and none on other garments", () => {
    expect(deelKnotSpots({ ...DEEL, style: { ...DEEL.style, deelButtons: "none" } })).toEqual([]);
    expect(deelKnotSpots(DEFAULT_SPEC)).toEqual([]);
  });

  it("sets each knot on the cloth point whose flat place is nearest, whichever way round the layout runs", () => {
    // A flat 3×3 grid laid out the other way round (u = −x): the cloth stands 1 m in front, so positions differ from the layout.
    const uv: number[] = [], position: number[] = [], normal: number[] = [];
    for (let row = 0; row < 3; row++) for (let col = 0; col < 3; col++) {
      uv.push(col * 0.1, -row * 0.1); position.push(col, -row, 1); normal.push(0, 0, 1);
    }
    const geometry = new BufferGeometry();
    geometry.setAttribute("uv", new BufferAttribute(new Float32Array(uv), 2));
    geometry.setAttribute("position", new BufferAttribute(new Float32Array(position), 3));
    geometry.setAttribute("normal", new BufferAttribute(new Float32Array(normal), 3));
    const [knot] = knotsOnCloth(geometry, [{ name: "side", at: { x: -0.1, y: 0.1 }, loopTo: { x: 0, y: 0.1 } }]);
    expect(knot.at).toEqual([1, -1, 1]);
    expect(knot.loopTo).toEqual([0, -1, 1]);
    expect(knot.normal).toEqual([0, 0, 1]);
  });
});
