import { describe, expect, it } from "vitest";
import { armReach } from "@/app/(main)/studio/_features/armReach";
import { framedWithArms } from "@/app/(main)/studio/_features/framedWithArms";
import { armPointsOf } from "@/app/(main)/studio/_features/armPointsOf";
import { viewerCameraPose } from "@/app/(main)/studio/_features/viewerCameraPose";
import type { ViewerFrame } from "@/types/garment3d";
import type { ArmJoints } from "@/types/mannequin";

const LEFT: ArmJoints = {
  side: 1, joint: [0.18, 1.4, 0], elbow: [0.2, 1.1, 0], wrist: [0.21, 0.85, 0], hand: [0.21, 0.77, 0],
  radii: { deltoid: 0.05, bicep: 0.045, elbow: 0.035, forearm: 0.035, wrist: 0.025 },
};
const mirrored = (arm: ArmJoints): ArmJoints => {
  const flip = ([x, y, z]: [number, number, number]): [number, number, number] => [-x, y, z];
  return { ...arm, side: -1, joint: flip(arm.joint), elbow: flip(arm.elbow), wrist: flip(arm.wrist), hand: flip(arm.hand) };
};
/** The arm posed by hand: its joints moved as the handles would show them, the hand carried on past the wrist. */
const posed = (arm: ArmJoints, raise: number, elbow: number): ArmJoints => {
  const [joint, bent, wrist] = armPointsOf(arm, { raise, swing: 0, elbow });
  const hand = wrist.clone().add(wrist.clone().sub(bent).setLength(0.08));
  return { ...arm, joint: joint.toArray(), elbow: bent.toArray(), wrist: wrist.toArray(), hand: hand.toArray() };
};
const TEE: ViewerFrame = { topY: 1.45, bottomY: 0.85, detailY: 1.2, headroom: 0.3, width: 0.92 };

// Raised arms were cut off by the picture's edge (2026-12-15).
describe("the camera takes in arms posed by hand", () => {
  it("hanging arms leave the garment's frame as it was", () => {
    expect(framedWithArms(TEE, armReach([LEFT, mirrored(LEFT)]))).toEqual(TEE);
  });

  it("an arm out at shoulder height widens the frame to its fingertips", () => {
    const out = posed(LEFT, 90, 0);
    const framed = framedWithArms(TEE, armReach([out, mirrored(LEFT)]));
    expect(framed.width / 2).toBeGreaterThanOrEqual(out.hand[0] + 0.09);
    expect(framed.topY).toBe(TEE.topY);
  });

  it("an arm raised above the shoulder raises the frame so the hand stays in the picture", () => {
    const up = posed(LEFT, 110, 0);
    const onForm = { ...TEE, headroom: 0.11 };
    expect(up.hand[1] + 0.09).toBeGreaterThan(onForm.topY + onForm.headroom);
    const framed = framedWithArms(onForm, armReach([up, mirrored(LEFT)]));
    expect(framed.topY + framed.headroom).toBeGreaterThanOrEqual(up.hand[1] + 0.09 - 0.005);
    expect(framed.bottomY).toBe(TEE.bottomY);
  });

  it("frames the same for the same pose, to the cm", () => {
    const nudged = { ...LEFT, hand: [0.2101, 0.7701, 0] as [number, number, number] };
    expect(armReach([nudged])).toEqual(armReach([LEFT]));
  });
});

describe("the camera steps back for what its widest lens cannot take in", () => {
  it("an arm out at shoulder height stays in a narrow picture", () => {
    const framed = framedWithArms(TEE, armReach([posed(LEFT, 90, 0), mirrored(LEFT)]));
    const aspect = 0.6;
    const { position, target, fov } = viewerCameraPose("front", framed, false, null, aspect);
    const high = 2 * position.distanceTo(target) * Math.tan((fov * Math.PI) / 360);
    expect(high * aspect).toBeGreaterThan(framed.width);
  });
});
