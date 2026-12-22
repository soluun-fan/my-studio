import { describe, expect, it } from "vitest";
import { DEFAULT_SPEC } from "@/lib/constants";
import { sewnGarmentOf } from "@/lib/garment/sewnGarmentOf";
import { wearerOf } from "@/lib/garment/wearerOf";

// A server drape beats while the garment is sewn too (2026-12-23: a jacket sewn round a tee's settled cloth was silent for 21 s,
// and under load the pool ended the worker as stuck). The watch only looks on: the garment sewn is the same.
const FORM = { kind: "form", gender: "female", display: "shoulders", pose: "relaxed" } as const;

describe("sewing beats", () => {
  it("calls the watch at every substep of the sewing, and sews the same garment as without it", () => {
    const spec = { ...DEFAULT_SPEC, measurements: { ...DEFAULT_SPEC.measurements, chest: DEFAULT_SPEC.measurements.chest + 1 } };
    let beats = 0;
    const watched = sewnGarmentOf(spec, wearerOf(spec, FORM), undefined, undefined, () => { beats++; });
    expect(beats).toBeGreaterThan(100);
    // No points moved: the same garment, sewn afresh under another key of the sewn-garment memory.
    const plain = sewnGarmentOf({ ...spec, pointMoves: {} }, wearerOf(spec, FORM));
    expect(Array.from(plain.loose)).toEqual(Array.from(watched.loose));
  }, 300000);
});
