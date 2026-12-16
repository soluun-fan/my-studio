import type { Vector3 } from "three";
import type { ArmRig } from "@/types/garment3d";

/** Room (m) round the middle of a hand that the thumb takes, and how far the fingertips reach (× wrist to knuckles), as `posedArm` keeps clear. */
const PALM = 0.04;
const FINGERTIPS = 2;

export type ArmSegment = { from: Vector3; to: Vector3; startRadius: number; endRadius: number };

/**
 * The arm as tapered capsules that follow the drawn limb's swell (deltoid, biceps, elbow, forearm, wrist, hand and
 * fingers: a long sleeve, such as a deel's, falls over the hand and must not let the thumb or fingers through),
 * at the same landmarks as buildArmGeometry, so cloth resting on the arm never lets the arm show through. The fingers and the
 * thumb's room count only for a garment whose sleeves `coverHands` (the deel's); every other garment meets the plain hand.
 */
export function armSegments(rig: ArmRig, coversHands = false): ArmSegment[] {
  const { joint, elbow, wrist, hand, radii } = rig;
  const onUpper = (share: number) => joint.clone().lerp(elbow, share);
  const onLower = (share: number) => elbow.clone().lerp(wrist, share);
  const deltoidEnd = onUpper(0.22);
  const bicepPeak = onUpper(0.55);
  const nearElbow = onUpper(0.9);
  const forearmPeak = onLower(0.28);
  const fingertips = wrist.clone().lerp(hand, FINGERTIPS);
  return [
    { from: joint, to: deltoidEnd, startRadius: radii.deltoid, endRadius: radii.deltoid * 0.98 },
    { from: deltoidEnd, to: bicepPeak, startRadius: radii.deltoid * 0.98, endRadius: radii.bicep },
    { from: bicepPeak, to: nearElbow, startRadius: radii.bicep, endRadius: radii.elbow * 1.06 },
    { from: nearElbow, to: elbow, startRadius: radii.elbow * 1.06, endRadius: radii.elbow },
    { from: elbow, to: forearmPeak, startRadius: radii.elbow, endRadius: radii.forearm },
    { from: forearmPeak, to: wrist, startRadius: radii.forearm, endRadius: radii.wrist },
    ...(coversHands
      ? [
        { from: wrist, to: hand, startRadius: Math.max(radii.wrist * 1.5, PALM), endRadius: Math.max(radii.wrist * 1.2, PALM) },
        { from: hand, to: fingertips, startRadius: Math.max(radii.wrist * 1.2, PALM), endRadius: radii.wrist * 0.8 },
      ]
      : [{ from: wrist, to: hand, startRadius: radii.wrist * 1.5, endRadius: radii.wrist * 1.2 }]),
  ];
}
