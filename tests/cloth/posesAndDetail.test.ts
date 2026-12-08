import { describe, expect, it } from "vitest";
import { DEFAULT_SPEC } from "@/lib/constants";
import { buildMannequin } from "@/lib/mannequin/buildMannequin";
import { draftPattern } from "@/lib/pattern/draftPattern";
import { buildGarmentGeometry } from "@/app/(main)/studio/_features/buildGarmentGeometry";
import { viewerCameraPose } from "@/app/(main)/studio/_features/viewerCameraPose";
import type { MannequinPose } from "@/types/garment3d";

describe("fabric detail camera", () => {
  it("frames a chest patch closely, then pulls back far enough for separated pieces", () => {
    const { profile, parts } = buildGarmentGeometry(DEFAULT_SPEC, draftPattern(DEFAULT_SPEC));
    const detail = viewerCameraPose("detail", profile, false);
    expect(detail.position.distanceTo(detail.target)).toBeGreaterThan(0.2);
    expect(detail.position.distanceTo(detail.target)).toBeLessThan(0.3);
    expect(detail.target.z).toBeGreaterThan(0.1);
    expect(detail.target.y).toBeLessThan(profile.armpitY);
    expect(detail.target.y).toBeGreaterThan(profile.waistY);
    const exploded = viewerCameraPose("detail", profile, true);
    const front = viewerCameraPose("front", profile, false);
    expect(exploded.position.distanceTo(exploded.target)).toBeGreaterThan(front.position.distanceTo(front.target));
    expect(front.position.distanceTo(front.target)).toBeGreaterThan(3);
    parts.forEach(part => part.geometry.dispose());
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
