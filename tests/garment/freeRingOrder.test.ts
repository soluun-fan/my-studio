import { describe, expect, it } from "vitest";
import { arrangePieces } from "@/lib/garment/arrangePieces";
import { cutGarment } from "@/lib/garment/cutGarment";
import { designGarment } from "@/lib/garment/designGarment";
import { buildMannequin } from "@/lib/mannequin/buildMannequin";
import { wearerOf } from "@/lib/garment/wearerOf";
import { draftPattern } from "@/lib/pattern/draftPattern";
import type { Arrangement } from "@/types/arrangement";
import type { GarmentSpec } from "@/types/pattern";
import { VIDEO_TOP } from "./videoTop";

// The video top drawn as a user draws it: front, then back, then their mirrors (added last). Its halves must still start round
// the body in the order their seams join them, or the seams pull across the body and the top slides down to the hips.
const DRAWN = VIDEO_TOP;
const [front, back, frontMirror, backMirror] = VIDEO_TOP.freePieces!;
/** The same halves listed in the order they lie round the body (back mirror, front mirror, front, back). */
const WRAPPED: GarmentSpec = { ...VIDEO_TOP, freePieces: [backMirror, frontMirror, front, back] };
const mannequin = buildMannequin(wearerOf(VIDEO_TOP, { kind: "form", gender: "female", display: "shoulders", pose: "relaxed" }));

/** Each drawn half's middle x and z as it starts, before any sewing (m). */
function startsOf(spec: GarmentSpec) {
  const design = designGarment(spec, draftPattern(spec), mannequin), cut = cutGarment(design, 0.02), p = arrangePieces(design, cut, mannequin);
  return Object.fromEntries(design.pieces.flatMap(({ key }, k) => {
    if (!key.startsWith("free-")) return [];
    const count = cut.panels[k].points.length, sum = [0, 0];
    for (let v = cut.first[k]; v < cut.first[k] + count; v++) [sum[0], sum[1]] = [sum[0] + p[v * 3], sum[1] + p[v * 3 + 2]];
    return [[key, { x: sum[0] / count, z: sum[1] / count }]];
  }));
}

describe("drawn pieces start round the body in seam order, not drawing order", () => {
  it("drawn front, back, mirrors: the same start as listed in wrap order", () => {
    const [drawn, listed] = [startsOf(DRAWN), startsOf(WRAPPED)];
    for (const key of ["free-1", "free-2", "free-3", "free-4"]) {
      expect(drawn[key].x, key).toBeCloseTo(listed[key].x, 6);
      expect(drawn[key].z, key).toBeCloseTo(listed[key].z, 6);
    }
  });

  it("the fronts meet at the centre front, front left half on the body's left; the backs behind", () => {
    const at = startsOf(DRAWN);
    expect(at["free-1"].x).toBeGreaterThan(0.03);
    expect(at["free-2"].x).toBeLessThan(-0.03);
    expect(Math.abs(at["free-1"].x + at["free-2"].x)).toBeLessThan(0.01);
    for (const key of ["free-3", "free-4"]) expect(at[key].z, key).toBeLessThan(Math.min(at["free-1"].z, at["free-2"].z));
  });

  it("two halves put on the same arrangement point lie side by side across it, in seam order", () => {
    const arrangement: Arrangement = { "free-1": "trunk.front.chest", "free-2": "trunk.front.chest" };
    const at = startsOf({ ...DRAWN, arrangement });
    expect(at["free-1"].x).toBeGreaterThan(0.05);
    expect(at["free-2"].x).toBeLessThan(-0.05);
  });
});
