import { describe, expect, it } from "vitest";
import { BufferAttribute, BufferGeometry } from "three";
import { beltFrontGeometry } from "@/app/(main)/studio/_features/beltFrontGeometry";
import { placeSleeveFlap } from "@/app/(main)/studio/_features/placeSleeveFlap";
import { sleeveEndRig } from "@/app/(main)/studio/_features/sleeveEndRig";
import { sleeveFlapGeometry } from "@/app/(main)/studio/_features/sleeveFlapGeometry";
import { tasselEndGeometry } from "@/app/(main)/studio/_features/tasselEndGeometry";
import { DEEL_CUFF_LOOK } from "@/lib/deel/deelCuffLook";
import { deelKnotHex } from "@/lib/deel/deelKnotHex";
import { DEEL_KNOT_DISPLAY } from "@/lib/deel/deelKnotDisplay";
import { DEFAULT_SPEC } from "@/lib/constants";
import { applyGarmentKind } from "@/lib/pattern/applyGarmentKind";
import { withTrimDyes } from "@/lib/pattern/withTrimDyes";

// D-77: the cuffs, belts and knots drawn on the 3D garment (display only).
const [ALONG, ROUND, RADIUS, ARM_X, LENGTH] = [7, 9, 0.05, 0.3, 0.3];

/** Half a sleeve hanging straight down the left arm: its flat layout (u down the arm, v round it), its free end at the wrist. */
function halfSleeve(): BufferGeometry {
  const position: number[] = [], normal: number[] = [], uv: number[] = [], index: number[] = [], copies: number[] = [];
  for (let i = 0; i < ALONG; i++) for (let j = 0; j < ROUND; j++) {
    const u = (i / (ALONG - 1)) * LENGTH, turn = (j / (ROUND - 1)) * Math.PI;
    position.push(ARM_X + RADIUS * Math.cos(turn), -u, RADIUS * Math.sin(turn));
    normal.push(Math.cos(turn), 0, Math.sin(turn));
    uv.push(u, turn * RADIUS);
    if (i + 1 < ALONG && j + 1 < ROUND) index.push(i * ROUND + j, (i + 1) * ROUND + j, i * ROUND + j + 1);
  }
  for (let j = 0; j + 1 < ROUND; j++) { const [a, b] = [(ALONG - 1) * ROUND + j, (ALONG - 1) * ROUND + j + 1]; copies.push(a, b, a, b); }
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new BufferAttribute(new Float32Array(position), 3));
  geometry.setAttribute("normal", new BufferAttribute(new Float32Array(normal), 3));
  geometry.setAttribute("uv", new BufferAttribute(new Float32Array(uv), 2));
  geometry.setIndex(index);
  geometry.userData = { count: ALONG * ROUND, copies: Uint32Array.from(copies) };
  return geometry;
}

describe("a deel's cuffs on the 3D sleeve end", () => {
  it("grows the цомбон past the sleeve end, long over the arm's top and short under it, its weave running on off the piece", () => {
    const sleeve = halfSleeve(), rig = sleeveEndRig(sleeve);
    expect(rig?.vertices).toHaveLength(ROUND);
    const rows = 5, flap = sleeveFlapGeometry(rig!, rows), { hoofPeakM, hoofBaseM } = DEEL_CUFF_LOOK;
    const placed = placeSleeveFlap(sleeve, rig!, flap, { rows, lengthAt: (side) => hoofBaseM + (hoofPeakM - hoofBaseM) * side ** 2, outAt: () => 0 });
    expect(placed).toBe(true);
    const position = flap.getAttribute("position"), uv = flap.getAttribute("uv");
    const footOf = (vertex: number) => rig!.vertices.indexOf(vertex) * rows + rows - 1;
    const [outer, inner] = [(ALONG - 1) * ROUND, (ALONG - 1) * ROUND + ROUND - 1];
    expect(position.getY(footOf(outer))).toBeCloseTo(-LENGTH - hoofPeakM, 3);
    expect(position.getY(footOf(inner))).toBeCloseTo(-LENGTH - hoofBaseM, 3);
    expect(uv.getX(footOf(outer))).toBeCloseTo(LENGTH + hoofPeakM, 3);
  });

  it("waits for a live sleeve that is not laid out yet", () => {
    const sleeve = halfSleeve(), rig = sleeveEndRig(sleeve)!;
    sleeve.setAttribute("position", new BufferAttribute(new Float32Array(ALONG * ROUND * 3), 3));
    expect(placeSleeveFlap(sleeve, rig, sleeveFlapGeometry(rig, 2), { rows: 2, lengthAt: () => 0.01, outAt: () => 0 })).toBe(false);
  });
});

describe("belts and knots on the 3D garment", () => {
  it("gives a leather belt a buckle and its end, a corset belt eyelets and lacing, a sash nothing at its front", () => {
    const leather = beltFrontGeometry("leather", 0.04), corset = beltFrontGeometry("corset", 0.08);
    expect(leather.metal?.getAttribute("position").count).toBeGreaterThan(0);
    expect(leather.strap).not.toBeNull();
    expect(corset.cord?.getAttribute("position").count).toBeGreaterThan(0);
    expect(beltFrontGeometry("cord", 0.02)).toEqual({ metal: null, strap: null, cord: null });
    const tassel = tasselEndGeometry(0.3, 1);
    tassel.computeBoundingBox();
    expect(tassel.boundingBox?.min.y).toBeLessThan(-0.3);
  });

  it("colours the knots as the edging, else brass on satin or brocade, else the cloth's own darker", () => {
    const deel = applyGarmentKind(DEFAULT_SPEC, "deel"), dye = { hex: "#802020", print: "plain" as const, printHex: "#ffffff" };
    expect(deelKnotHex(withTrimDyes(deel, { trimHex: "#ebe1c8" }), dye, true)).toBe("#ebe1c8");
    expect(deelKnotHex(deel, dye, true)).toBe(DEEL_KNOT_DISPLAY.brassHex);
    expect(deelKnotHex(deel, { ...dye, print: "brocade" }, false)).toBe(DEEL_KNOT_DISPLAY.brassHex);
    expect(deelKnotHex(deel, dye, false)).not.toBe("#802020");
  });
});
