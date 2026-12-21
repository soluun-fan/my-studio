import { describe, expect, it } from "vitest";
import { DEFAULT_SPEC } from "@/lib/constants";
import { settleGarment } from "@/lib/garment/settleGarment";
import { sewnGarmentOf } from "@/lib/garment/sewnGarmentOf";
import { wearerOf } from "@/lib/garment/wearerOf";
import { zipperTacks } from "@/lib/trims/zipperTacks";
import { drapeRequestSchema } from "@/app/(main)/studio/_features/drapeRequestSchema";
import type { DrapeRequest } from "@/types/drape";
import type { GarmentSpec } from "@/types/pattern";
import type { Zipper } from "@/types/zipper";

const FORM = { kind: "form", gender: "male", display: "shoulders", pose: "relaxed" } as const;
// The tee's left side seam unpicked (C5) and a zipper put in its place, front side to back side (segments 3–4 on both).
const spec: GarmentSpec = { ...DEFAULT_SPEC, seams: { added: [], removed: ["front.sideLeft~back.sideLeft"] } };
const side = (piece: "front" | "back") => ({ piece, from: { segment: 3, at: 0 }, to: { segment: 4, at: 1 } });
const zipper = (closed: number): Zipper => ({ id: "zipper-1", a: side("front"), b: side("back"), closed });
const sewn = sewnGarmentOf(spec, wearerOf(spec, FORM));
const chainOf = (closed: number) => zipperTacks(sewn.design, sewn.cut, sewn.loose, sewn.pattern, [zipper(closed)]);

describe("zippers (G2) hold two seam sides together as far as they are zipped", () => {
  it("puts a tooth pair about every particle spacing along the zipped share, front to back", () => {
    const whole = chainOf(1)!, half = chainOf(0.5)!;
    // The side is about 48 cm long; the coarse cloth's particles are DRAPE_PARTICLE_DISTANCE apart.
    expect(whole.a.length).toBeGreaterThan(10);
    expect(half.a.length).toBeLessThan(whole.a.length * 0.6 + 1);
    expect(Array.from(whole.b).every((other) => other >= 0)).toBe(true);
    expect(chainOf(0)).toBeUndefined();
  });

  it("is checked in the drape request", () => {
    const request = { spec, fabric: "jersey", mannequin: FORM, trims: { zippers: [zipper(0.7)] } };
    expect(drapeRequestSchema.safeParse(request).success).toBe(true);
    expect(drapeRequestSchema.safeParse({ ...request, trims: { zippers: [zipper(1.5)] } }).success).toBe(false);
  });

  it("zipped up, the unpicked side stays closed on the form; open, it gapes", () => {
    const request: DrapeRequest = { spec, fabric: "jersey", mannequin: FORM };
    const { a, b } = chainOf(1)!;
    const gaps = (p: Float64Array) => Array.from(a, (from, k) => Math.hypot(...[0, 1, 2].map((axis) => p[from * 3 + axis] - p[b[k] * 3 + axis])));
    const open = gaps(settleGarment(request).positions), zipped = gaps(settleGarment({ ...request, trims: { zippers: [zipper(1)] } }).positions);
    expect(Math.max(...zipped)).toBeLessThan(0.015);
    expect(Math.max(...open)).toBeGreaterThan(Math.max(...zipped) + 0.01);
  });
}, 600000);
