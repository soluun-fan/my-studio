import { describe, expect, it } from "vitest";
import { DEFAULT_SPEC, GARMENT_KINDS } from "@/lib/constants";
import { buildMannequin } from "@/lib/mannequin/buildMannequin";
import { applyGarmentKind } from "@/lib/pattern/applyGarmentKind";
import { garmentFrame } from "@/app/(main)/studio/_features/garmentFrame";
import { viewerCameraPose } from "@/app/(main)/studio/_features/viewerCameraPose";
import type { MannequinPose } from "@/types/garment3d";

describe("viewer camera", () => {
  it.each(GARMENT_KINDS)("keeps the whole %s in view", (kind) => {
    const frame = garmentFrame(applyGarmentKind(DEFAULT_SPEC, kind));
    expect(frame.topY).toBeGreaterThan(frame.bottomY);
    expect(frame.bottomY).toBeGreaterThanOrEqual(0);
    const { position, target } = viewerCameraPose("front", frame);
    const seen = 2 * position.distanceTo(target) * Math.tan((30 / 2) * (Math.PI / 180));
    expect(seen).toBeGreaterThan(frame.topY - frame.bottomY);
  });
});

describe("mannequin arm poses", () => {
  it("keeps arms symmetric at rest and provides distinct hip and crossed poses", () => {
    const [relaxed, hips, crossed] = (["relaxed", "hands_on_hips", "crossed"] as MannequinPose[]).map((pose) =>
      buildMannequin({ measurements: DEFAULT_SPEC.measurements, mannequin: { kind: "body", gender: "male", display: "full", pose } }).arms);
    expect(relaxed[0].wrist.x).toBeCloseTo(-relaxed[1].wrist.x, 9);
    expect(relaxed[0].hand.y).toBeCloseTo(relaxed[1].hand.y, 9);
    expect(hips[0].wrist.x).not.toBeCloseTo(relaxed[0].wrist.x, 3);
    expect(crossed[0].wrist.x).toBeGreaterThan(crossed[0].elbow.x);
    expect(crossed[1].wrist.x).toBeLessThan(crossed[1].elbow.x);
    expect(crossed[0].hand.z).toBeGreaterThan(relaxed[0].hand.z);
  }, 60000);
});
