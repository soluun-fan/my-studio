import { Vector3 } from "three";
import type { ArmAngles, ArmRig, MannequinPose } from "@/types/garment3d";
import { limbClearsBody } from "./limbClearsBody";
import { solveTwoBoneArm } from "./solveTwoBoneArm";

/** Room (m) kept between arm and body for the garment's side and sleeve to sit in. */
const GAP = 0.012;
/** A hand: the room (m) its thumb and fingers take round its middle, and how far its fingertips reach beyond the knuckles (× wrist to knuckles). */
const HAND_RADIUS = 0.045;
const FINGERTIPS = 2;
const degrees = (value: number) => (value * Math.PI) / 180;
/**
 * A hanging arm (degrees): how far out from straight down at least, how far swung forward, and how its forearm bends (in, forward).
 * Walking swings the right arm forward, opposite the left leg's stride (`strideLegs`); the arm in front bends more. Arms hang no
 * closer than the room kept for cloth: the upper arm meets the side of the chest at about 20° out, and cloth pinched there passed through itself.
 */
const hangingOf = (pose: MannequinPose, side: 1 | -1, hang: number) => {
  if (pose === "a_pose") return { out: 45, swing: 0, inward: 0, forward: 0.04 };
  if (pose === "walking") return side === 1 ? { out: 20, swing: -14, inward: 0.04, forward: 0.1 } : { out: 20, swing: 16, inward: 0.12, forward: 0.4 };
  return { out: hang, swing: 0, inward: 0.16, forward: 0.2 };
};

/**
 * Where an arm's joints go in a pose. `rest` gives its shoulder, bone lengths and thickness; `torso` the body's points the
 * arm must stay clear of. `hang` is how far (degrees) a relaxed arm stands away from hanging straight down. `angles`, when given,
 * pose the arm by hand instead (CLO's joint posing).
 */
export function posedArm(rest: ArmRig, torso: Vector3[], waistY: number, pose: MannequinPose, hang: number, angles?: ArmAngles): ArmRig {
  const { side, joint, radii } = rest;
  const upper = joint.distanceTo(rest.elbow), lower = rest.elbow.distanceTo(rest.wrist), hand = rest.wrist.distanceTo(rest.hand);
  const rigOf = (elbow: Vector3, wrist: Vector3, pointing: Vector3): ArmRig =>
    ({ side, joint, elbow, wrist, hand: wrist.clone().addScaledVector(pointing.normalize(), hand), radii });
  const isClear = ({ elbow, wrist, hand: knuckles }: ArmRig) =>
    limbClearsBody(torso, joint, elbow, radii.bicep, GAP, 0.5) && limbClearsBody(torso, elbow, wrist, radii.forearm, GAP)
    && limbClearsBody(torso, wrist, wrist.clone().lerp(knuckles, FINGERTIPS), HAND_RADIUS, GAP);

  if (angles) {
    // Raised and swung as asked, the forearm bent forward and a little in; raised further only while it would touch the body.
    const { raise, swing, elbow: bend } = angles;
    for (let angle = raise; ; angle++) {
      const along = new Vector3(side * Math.sin(degrees(angle)), -Math.cos(degrees(angle)) * Math.cos(degrees(swing)), Math.cos(degrees(angle)) * Math.sin(degrees(swing)));
      const elbow = joint.clone().addScaledVector(along, upper);
      const toward = new Vector3(-side * 0.35, 0, 1);
      const across = toward.addScaledVector(along, -toward.dot(along)).normalize();
      const forearm = along.clone().multiplyScalar(Math.cos(degrees(bend))).addScaledVector(across, Math.sin(degrees(bend)));
      const rig = rigOf(elbow, elbow.clone().addScaledVector(forearm, lower), forearm);
      if (isClear(rig) || angle >= Math.max(raise + 25, 120)) return rig;
    }
  }

  if (pose === "hands_on_hips") {
    // The wrist rests on the side of the waist, elbow out and a little back.
    const beside = torso.filter((point) => Math.abs(point.y - waistY) < 0.02);
    const waistX = Math.max(...beside.map((point) => Math.abs(point.x)));
    for (let push = 0; ; push++) {
      const target = new Vector3(side * (waistX + radii.wrist + GAP + push * 0.006), waistY - 0.03, 0.03);
      const { elbow, wrist } = solveTwoBoneArm(joint, target, upper, lower, new Vector3(side, 0, -0.45));
      const rig = rigOf(elbow, wrist, new Vector3(-side * 0.15, -0.75, 0.6));
      if (isClear(rig) || push === 20) return rig;
    }
  }

  if (pose === "crossed") {
    // Upper arms forward, forearms across the front at two heights (the left one in front), opening until clear.
    for (let abduction = 12; ; abduction++) {
      const flexion = degrees(32 + (abduction - 12) * 0.4);
      const along = new Vector3(side * Math.sin(degrees(abduction)), -Math.cos(degrees(abduction)) * Math.cos(flexion), Math.sin(flexion)).normalize();
      const elbow = joint.clone().addScaledVector(along, upper);
      const forearm = new Vector3(-side * 0.93, side > 0 ? 0.22 : 0.04, side > 0 ? 0.3 : 0.2).normalize();
      const wrist = elbow.clone().addScaledVector(forearm, lower);
      const rig = rigOf(elbow, wrist, forearm);
      if (isClear(rig) || abduction === 50) return rig;
    }
  }

  // Hanging: out from the body (opened further until clear), swung forward or back, the forearm softly bent in and forward.
  const { out, swing, inward, forward } = hangingOf(pose, side, hang);
  for (let angle = out; ; angle++) {
    const along = new Vector3(side * Math.sin(degrees(angle)), -Math.cos(degrees(angle)) * Math.cos(degrees(swing)), Math.cos(degrees(angle)) * Math.sin(degrees(swing)));
    const elbow = joint.clone().addScaledVector(along, upper);
    const forearm = along.clone().add(new Vector3(-side * inward, 0, forward)).normalize();
    const wrist = elbow.clone().addScaledVector(forearm, lower);
    const rig = rigOf(elbow, wrist, forearm);
    if (isClear(rig) || angle >= Math.max(45, out + 13)) return rig;
  }
}
