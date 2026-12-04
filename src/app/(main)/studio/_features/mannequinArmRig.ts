import { Vector3 } from "three";
import type { ArmRig, MannequinPose, TorsoProfile } from "@/types/garment3d";
import { armClearsTorso } from "./armClearsTorso";
import { solveTwoBoneArm } from "./solveTwoBoneArm";

/** Room (m) kept between arm and body for the garment's side and sleeve to sit in. */
const GAP = 0.012;
const degrees = (value: number) => (value * Math.PI) / 180;

/** Ramanujan's ellipse perimeter: the form's chest girth, which scales the arms. */
const girthOf = ({ a, b }: { a: number; b: number }) => Math.PI * (3 * (a + b) - Math.sqrt((3 * a + b) * (a + 3 * b)));

/**
 * Body-scaled mannequin arms. Each hangs from a ball joint tucked inside the rounded shoulder cap (so the deltoid
 * grows out of the shoulder instead of meeting it at a seam). Proportions are adult averages (upper arm girth ≈ 27%
 * of chest girth, upper arm ≈ 32% and forearm ≈ 26% of chest girth in length); the arm opens away from the
 * body until it keeps a clear gap from the torso.
 */
export function mannequinArmRig(profile: TorsoProfile, pose: MannequinPose): ArmRig[] {
  const girth = girthOf(profile.chest);
  const bicep = (girth * 0.27) / (2 * Math.PI);
  const radii = { deltoid: bicep * 1.12, bicep, elbow: bicep * 0.74, forearm: bicep * 0.82, wrist: bicep * 0.56 };
  const upper = girth * 0.32;
  const lower = girth * 0.26;
  const hand = girth * 0.09;

  return ([-1, 1] as const).map((side): ArmRig => {
    // Like the head of the humerus, the ball sits ~6 cm under the shoulder top, inside the armhole ring: the torso's
    // rounded cap covers it and the deltoid bulges out at the side, so the armhole seam goes round the arm's root.
    const joint = new Vector3(side * (profile.shoulder.a - radii.deltoid * 0.3), profile.shoulderY - radii.deltoid * 1.4, 0);
    const clear = (elbow: Vector3, wrist: Vector3) =>
      armClearsTorso(profile, joint, elbow, radii.bicep, GAP, 0.45) && armClearsTorso(profile, elbow, wrist, radii.forearm, GAP);

    if (pose === "relaxed") {
      // Open the arm out from the side (and a touch forward) until it clears the body, then a soft elbow bend.
      for (let abduction = 8; abduction <= 60; abduction++) {
        const along = new Vector3(side * Math.sin(degrees(abduction)), -Math.cos(degrees(abduction)), Math.sin(degrees(4))).normalize();
        const elbow = joint.clone().addScaledVector(along, upper);
        const forearm = along.clone().add(new Vector3(0, 0, 0.26)).normalize();
        const wrist = elbow.clone().addScaledVector(forearm, lower);
        if (!clear(elbow, wrist) && abduction < 60) continue;
        return { side, joint, elbow, wrist, hand: wrist.clone().addScaledVector(forearm, hand), radii };
      }
    }

    if (pose === "crossed") {
      // Upper arms forward, forearms across the front at two heights (the left one in front), opening until clear.
      for (let abduction = 12; abduction <= 50; abduction++) {
        const flexion = degrees(32 + (abduction - 12) * 0.4);
        const along = new Vector3(side * Math.sin(degrees(abduction)), -Math.cos(degrees(abduction)) * Math.cos(flexion), Math.sin(flexion)).normalize();
        const elbow = joint.clone().addScaledVector(along, upper);
        const forearm = new Vector3(-side * 0.93, side > 0 ? 0.22 : 0.04, side > 0 ? 0.3 : 0.2).normalize();
        const wrist = elbow.clone().addScaledVector(forearm, lower);
        if (!clear(elbow, wrist) && abduction < 50) continue;
        return { side, joint, elbow, wrist, hand: wrist.clone().addScaledVector(forearm, hand), radii };
      }
    }

    // Hands on hips: the wrist rests on the side of the waist, elbow out and a little back.
    for (let push = 0; push < 20; push++) {
      const target = new Vector3(side * (profile.waist.a + radii.wrist + GAP + push * 0.006), profile.waistY - 0.015, profile.waist.b * 0.2);
      const { elbow, wrist } = solveTwoBoneArm(joint, target, upper, lower, new Vector3(side, 0, -0.45));
      if (!clear(elbow, wrist) && push < 19) continue;
      return { side, joint, elbow, wrist, hand: wrist.clone().addScaledVector(new Vector3(-side * 0.15, -0.75, 0.6).normalize(), hand), radii };
    }
    throw new Error("unreachable");
  });
}
