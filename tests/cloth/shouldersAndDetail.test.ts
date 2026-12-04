import { describe, expect, it } from "vitest";
import { Vector3 } from "three";
import { DEFAULT_SPEC } from "@/lib/constants";
import { stepCloth } from "@/lib/cloth/stepCloth";
import { updateClothSurfaces } from "@/lib/cloth/updateClothSurfaces";
import { draftPattern } from "@/lib/pattern/draftPattern";
import { bodyProfile } from "@/app/(main)/studio/_features/bodyProfile";
import { buildGarmentGeometry } from "@/app/(main)/studio/_features/buildGarmentGeometry";
import { createGarmentCloth } from "@/app/(main)/studio/_features/createGarmentCloth";
import { mannequinArmRig } from "@/app/(main)/studio/_features/mannequinArmRig";
import { sleeveHangFrames } from "@/app/(main)/studio/_features/sleeveHangFrames";
import { ellipseDepth } from "@/app/(main)/studio/_features/ellipseDepth";
import { torsoEllipseAt } from "@/app/(main)/studio/_features/torsoEllipseAt";
import { viewerCameraPose } from "@/app/(main)/studio/_features/viewerCameraPose";

describe("integrated shoulder form", () => {
  it.each([70, 96, 150])("rounds the shoulder without a step at a %i cm chest", (chest) => {
    const profile = bodyProfile({ ...DEFAULT_SPEC.measurements, chest }, 0.6);
    const below = torsoEllipseAt(profile, profile.shoulderY - 0.0001);
    const at = torsoEllipseAt(profile, profile.shoulderY);
    const above = torsoEllipseAt(profile, profile.shoulderY + 0.0001);
    expect(Math.abs(below.a - at.a)).toBeLessThan(0.001);
    expect(Math.abs(above.a - at.a)).toBeLessThan(0.001);
    expect(Math.abs(below.b - at.b)).toBeLessThan(0.001);
    expect(Math.abs(above.b - at.b)).toBeLessThan(0.001);
    expect(profile.shoulder.a).toBeGreaterThan(profile.neck.a);
  });

  it("keeps simulated sleeve cloth outside the single torso surface", () => {
    const garment = buildGarmentGeometry(DEFAULT_SPEC, draftPattern(DEFAULT_SPEC));
    const body = bodyProfile(DEFAULT_SPEC.measurements, garment.profile.hemY - 0.12);
    const cloth = createGarmentCloth(garment.parts, garment.profile);
    for (let step = 0; step < 360; step++) stepCloth(cloth.state, body);
    updateClothSurfaces(cloth.state, cloth.surfaces, body);
    for (const surface of cloth.surfaces.filter(surface => surface.isSleeve)) {
      const positions = surface.geometry.getAttribute("position");
      for (let i = surface.supportVertexCount; i < positions.count; i++) {
        const point = new Vector3().fromBufferAttribute(positions, i);
        if (point.y >= body.hemY && point.y <= body.neckY) {
          const ellipse = torsoEllipseAt(body, point.y);
          const surfaceDistance = Math.hypot(point.x / ellipse.a, point.z / ellipseDepth(ellipse, point.z));
          expect(surfaceDistance).toBeGreaterThanOrEqual(1 - 0.001);
        }
      }
    }
    garment.parts.forEach(part => part.geometry.dispose());
  }, 20000);
});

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
    const profile = bodyProfile(DEFAULT_SPEC.measurements, 0.6);
    const hang = sleeveHangFrames(DEFAULT_SPEC, draftPattern(DEFAULT_SPEC));
    const relaxed = mannequinArmRig(profile, "relaxed", hang);
    const hips = mannequinArmRig(profile, "hands_on_hips", hang);
    const crossed = mannequinArmRig(profile, "crossed", hang);
    expect(relaxed[0].wrist.x).toBeCloseTo(-relaxed[1].wrist.x, 9);
    expect(relaxed[0].hand.y).toBeCloseTo(relaxed[1].hand.y, 9);
    expect(hips[0].wrist.x).not.toBeCloseTo(relaxed[0].wrist.x, 3);
    expect(crossed[0].wrist.x).toBeGreaterThan(crossed[0].elbow.x);
    expect(crossed[1].wrist.x).toBeLessThan(crossed[1].elbow.x);
    expect(crossed[0].hand.z).toBeGreaterThan(relaxed[0].hand.z);
  });
});
