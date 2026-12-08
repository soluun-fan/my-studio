import { describe, expect, it } from "vitest";
import { Vector3 } from "three";
import { DEFAULT_SPEC, GARMENT_KINDS } from "@/lib/constants";
import { buildMannequin } from "@/lib/mannequin/buildMannequin";
import { applyGarmentKind } from "@/lib/pattern/applyGarmentKind";
import { detailPoint } from "@/app/(main)/studio/_features/detailPoint";
import { garmentFrame } from "@/app/(main)/studio/_features/garmentFrame";
import { viewerCameraPose } from "@/app/(main)/studio/_features/viewerCameraPose";
import type { DrapedPart } from "@/types/drape";
import type { MannequinPose } from "@/types/garment3d";

describe("viewer camera", () => {
  it("frames a patch of cloth closely, then pulls back far enough for separated pieces", () => {
    const frame = garmentFrame(DEFAULT_SPEC), patch = new Vector3(0.05, frame.detailY, 0.14);
    const detail = viewerCameraPose("detail", frame, false, patch);
    expect(detail.position.distanceTo(detail.target)).toBeGreaterThan(0.2);
    expect(detail.position.distanceTo(detail.target)).toBeLessThan(0.3);
    expect(detail.target).toEqual(patch);
    const exploded = viewerCameraPose("detail", frame, true, patch);
    const front = viewerCameraPose("front", frame, false, null);
    expect(exploded.position.distanceTo(exploded.target)).toBeGreaterThan(front.position.distanceTo(front.target));
    expect(front.position.distanceTo(front.target)).toBeGreaterThan(3);
  });

  it("looks at the cloth's outside in front, never at the back of the garment", () => {
    const position = [0.05, 1.2, 0.15, 0.05, 1.2, -0.12, 0.2, 1.2, 0.02];
    const part = { key: "front", position } as DrapedPart;
    expect(detailPoint({ parts: [part] }, 1.21)?.toArray()).toEqual([0.05, 1.2, 0.15]);
    expect(detailPoint(null, 1.21)).toBeNull();
  });

  it.each(GARMENT_KINDS)("keeps the whole %s in view", (kind) => {
    const frame = garmentFrame(applyGarmentKind(DEFAULT_SPEC, kind));
    expect(frame.topY).toBeGreaterThan(frame.detailY);
    expect(frame.detailY).toBeGreaterThan(frame.bottomY);
    expect(frame.bottomY).toBeGreaterThanOrEqual(0);
    const { position, target } = viewerCameraPose("front", frame, false, null);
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
