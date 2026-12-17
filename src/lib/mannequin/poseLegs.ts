import { Quaternion, Vector3 } from "three";
import type { LegAngles, MannequinSettings } from "@/types/garment3d";
import type { FittedBody } from "@/types/mannequin";
import { LEG_POSE_RANGES } from "./legPoseRanges";
import { turnLegs } from "./turnLegs";

/** How far (degrees) the ankle turns to keep the foot level under a swung or bent leg; past it the foot tips with the shin. */
const ANKLE_MOST = 30;

const radians = (degrees: number) => (degrees * Math.PI) / 180;
const within = (key: keyof LegAngles, value: number) => Math.min(LEG_POSE_RANGES[key].max, Math.max(LEG_POSE_RANGES[key].min, value));
const about = (axis: Vector3, degrees: number) => new Quaternion().setFromAxisAngle(axis, radians(degrees));
const SIDEWAYS = new Vector3(1, 0, 0), FORWARD = new Vector3(0, 0, 1);

/**
 * Poses each leg of a standing body by hand (plan E1, CLO's joint posing): the thigh swings forward or back and spreads out from the
 * hip, the shin bends back at the knee, and the foot stays as level as its ankle allows. Angles past `LEG_POSE_RANGES` are held to it.
 */
export function poseLegs(body: Pick<FittedBody, "model" | "positions" | "joint">, legPose: NonNullable<MannequinSettings["legPose"]>): void {
  const turnsOf = (suffix: "l" | "r", angles: LegAngles) => {
    const hip = within("hip", angles.hip), knee = within("knee", angles.knee);
    // Out is away from the middle: towards the side the hip joint is on.
    const out = about(FORWARD, Math.sign(body.joint(`thigh_${suffix}`).x) * within("spread", angles.spread));
    // A positive angle about +x turns a hanging leg back; forward is its opposite (as in `strideLegs`).
    const thigh = out.clone().multiply(about(SIDEWAYS, -hip));
    const shin = thigh.clone().multiply(about(SIDEWAYS, knee));
    const ankle = Math.min(ANKLE_MOST, Math.max(-ANKLE_MOST, knee - hip));
    const foot = shin.clone().multiply(about(SIDEWAYS, -ankle));
    return [thigh, shin, foot, foot.clone()];
  };
  turnLegs(body, { l: turnsOf("l", legPose.left), r: turnsOf("r", legPose.right) });
}
