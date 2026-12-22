import { describe, expect, it } from "vitest";
import { DEFAULT_SPEC } from "@/lib/constants";
import { figureLadder } from "@/lib/mannequin/figureLadder";
import { hemLengthCm } from "@/lib/pattern/hemLengthCm";
import { NECK_HANG_TAKE_UP } from "@/lib/pattern/neckHangTakeUp";
import { measuredSpec } from "@/app/(main)/studio/_features/measuredSpec";
import type { GarmentSpec } from "@/types/pattern";

const hem = { rung: "hipJoint", share: 0.3 } as const;

describe("a photo's hem on a garment hung from the neck (take-up over shoulder and bust, eval 2026-12-21)", () => {
  it("a tee or dress gets its fit's take-up back; a skirt and trousers, measured from the waist, do not", () => {
    const ladder = figureLadder(DEFAULT_SPEC.measurements, "female");
    for (const kind of ["tee", "dress"] as const) {
      for (const fit of ["slim", "regular", "oversized"] as const) {
        expect(hemLengthCm(kind, hem, ladder, null, fit) - hemLengthCm(kind, hem, ladder)).toBeCloseTo(NECK_HANG_TAKE_UP[kind]![fit], 6);
      }
    }
    expect(hemLengthCm("skirt", hem, ladder, null, "slim")).toBeCloseTo(hemLengthCm("skirt", hem, ladder), 6);
    expect(hemLengthCm("pants", { rung: "ankle", share: 0 }, ladder, null, "slim")).toBeCloseTo(hemLengthCm("pants", { rung: "ankle", share: 0 }, ladder), 6);
  }, 60000);

  it("the studio's measured tee is longer, the closer it fits, for the same hem in the photo", () => {
    const tee = (fit: "slim" | "oversized"): GarmentSpec => ({ ...DEFAULT_SPEC, style: { ...DEFAULT_SPEC.style, fit } });
    const slim = measuredSpec(tee("slim"), hem, null).measurements.length, loose = measuredSpec(tee("oversized"), hem, null).measurements.length;
    expect(slim - loose).toBeCloseTo(NECK_HANG_TAKE_UP.tee!.slim - NECK_HANG_TAKE_UP.tee!.oversized, 0);
  }, 60000);
});
