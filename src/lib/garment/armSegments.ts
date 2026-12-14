import type { Vector3 } from "three";
import type { ArmRig } from "@/types/garment3d";

export type ArmSegment = { from: Vector3; to: Vector3; startRadius: number; endRadius: number };

/**
 * The arm as tapered capsules that follow the drawn limb's swell (deltoid, biceps, elbow, forearm, wrist, hand),
 * at the same landmarks as buildArmGeometry, so cloth resting on the arm never lets the arm show through.
 */
export function armSegments(rig: ArmRig): ArmSegment[] {
  const { joint, elbow, wrist, hand, radii } = rig;
  const onUpper = (share: number) => joint.clone().lerp(elbow, share);
  const onLower = (share: number) => elbow.clone().lerp(wrist, share);
  const deltoidEnd = onUpper(0.22);
  const bicepPeak = onUpper(0.55);
  const nearElbow = onUpper(0.9);
  const forearmPeak = onLower(0.28);
  return [
    { from: joint, to: deltoidEnd, startRadius: radii.deltoid, endRadius: radii.deltoid * 0.98 },
    { from: deltoidEnd, to: bicepPeak, startRadius: radii.deltoid * 0.98, endRadius: radii.bicep },
    { from: bicepPeak, to: nearElbow, startRadius: radii.bicep, endRadius: radii.elbow * 1.06 },
    { from: nearElbow, to: elbow, startRadius: radii.elbow * 1.06, endRadius: radii.elbow },
    { from: elbow, to: forearmPeak, startRadius: radii.elbow, endRadius: radii.forearm },
    { from: forearmPeak, to: wrist, startRadius: radii.forearm, endRadius: radii.wrist },
    { from: wrist, to: hand, startRadius: radii.wrist * 1.5, endRadius: radii.wrist * 1.2 },
  ];
}
