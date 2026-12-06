import { Vector3 } from "three";
import type { ArmRig, MannequinPose, TorsoProfile } from "@/types/garment3d";
import { armClearsTorso } from "./armClearsTorso";
import type { SleeveFrame } from "./sleeveFrame";
import { solveTwoBoneArm } from "./solveTwoBoneArm";

/** Room (m) kept between arm and body for the garment's side and sleeve to sit in. */
const GAP = 0.012;
/** Largest angle (degrees from hanging straight down) of the fitting pose's upper arm. */
const MAX_ABDUCTION = 42;
const degrees = (value: number) => (value * Math.PI) / 180;

/** Ramanujan's ellipse perimeter: the form's chest girth, which scales the arms. */
const girthOf = ({ a, b }: { a: number; b: number }) => Math.PI * (3 * (a + b) - Math.sqrt((3 * a + b) * (a + 3 * b)));

/**
 * Body-scaled mannequin arms. Each hangs from a ball joint tucked inside the rounded shoulder cap (so the deltoid
 * grows out of the shoulder instead of meeting it at a seam). Proportions are adult averages (upper arm girth ≈ 27%
 * of chest girth, upper arm ≈ 32% and forearm ≈ 26% of chest girth in length). Posed arms keep a clear gap from
 * the torso; `hang` is how the garment's empty sleeves hang (see sleeveHangFrames). `thickness` scales the limbs' girth
 * (the female figure's arms are slimmer for the same chest).
 */
export function mannequinArmRig(profile: TorsoProfile, pose: MannequinPose, hang: SleeveFrame[], thickness = 1): ArmRig[] {
  const girth = girthOf(profile.chest);
  const bicep = (girth * 0.27 * thickness) / (2 * Math.PI);
  const radii = { deltoid: bicep * 1.12, bicep, elbow: bicep * 0.74, forearm: bicep * 0.82, wrist: bicep * 0.56 };
  const upper = girth * 0.32;
  const lower = girth * 0.26;
  const hand = girth * 0.09;

  return ([-1, 1] as const).map((side, index): ArmRig => {
    // Fitting pose (an A-pose, as drape software uses): the upper arm runs down the axis the empty sleeve hangs on,
    // so the arm sits centred in its sleeve and clear of the garment's underarm. The ball joint sits on that axis
    // ~6 cm under the shoulder top, like the head of the humerus, inside the armhole ring.
    // A loose sleeve can hang near horizontal; the arm turns down to at most ~42° about the centre of the sleeve's
    // opening, where the garment's underarm still clears it.
    const hangAngle = Math.atan2(Math.abs(hang[index].direction.x), -hang[index].direction.y);
    const angle = Math.min(hangAngle, degrees(MAX_ABDUCTION));
    const direction = new Vector3(side * Math.sin(angle), -Math.cos(angle), 0);
    const origin = hang[index].origin;
    const lift = Math.max(0.02, (profile.shoulderY - radii.deltoid * 1.4 - origin.y) / -direction.y);
    const joint = origin.clone().addScaledVector(direction, -lift);
    const clear = (elbow: Vector3, wrist: Vector3) =>
      armClearsTorso(profile, joint, elbow, radii.bicep, GAP, 0.45) && armClearsTorso(profile, elbow, wrist, radii.forearm, GAP);

    if (pose === "relaxed") {
      // Forearm with a soft bend, swinging slightly forward and back toward the body.
      const elbow = joint.clone().addScaledVector(direction, upper);
      const forearm = direction.clone().add(new Vector3(-side * 0.16, 0, 0.2)).normalize();
      const wrist = elbow.clone().addScaledVector(forearm, lower);
      return { side, joint, elbow, wrist, hand: wrist.clone().addScaledVector(forearm, hand), radii };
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
