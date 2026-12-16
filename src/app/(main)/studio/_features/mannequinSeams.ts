import { Vector3 } from "three";
import type { MannequinMesh } from "@/types/mannequin";
import { seamLoop } from "./seamLoop";

/** The upper-arm seam sits this share of the way from shoulder joint to elbow, as a shop mannequin's arm comes off there. */
const SHOULDER_SHARE = 0.18;
/** How far (m) round a joint its seam may reach: past it, the plane would meet another part of the body. */
const ARM_REACH = 0.08;
const HIP_REACH = 0.3;
/** The hip seam (m) above the crotch: where a display mannequin's legs come off. */
const HIP_RISE = 0.035;

/**
 * The seam lines of a display mannequin, where its parts come apart: round each arm at the shoulder, elbow and wrist, and round
 * the hips, as the photographs of shop mannequins show them.
 */
export function mannequinSeams({ position, index, region, regions, arms, landmarks }: MannequinMesh): Vector3[][] {
  const partOf = (point: number) => regions[region[point]] ?? "";
  const loops = arms.flatMap(({ side, joint, elbow, wrist, hand }) => {
    const part = side === 1 ? "armLeft" : "armRight", isOn = (point: number) => partOf(point) === part;
    const [shoulderAt, elbowAt, wristAt, handAt] = [joint, elbow, wrist, hand].map((at) => new Vector3(...at));
    const upper = elbowAt.clone().sub(shoulderAt), fore = wristAt.clone().sub(elbowAt);
    return [
      { at: shoulderAt.clone().addScaledVector(upper, SHOULDER_SHARE), axis: upper },
      { at: elbowAt, axis: upper.clone().normalize().add(fore.clone().normalize()) },
      { at: wristAt, axis: handAt.clone().sub(elbowAt) },
    ].map(({ at, axis }) => seamLoop(position, index, { at, axis, reach: ARM_REACH, isOn }));
  });
  const hipY = landmarks.crotchY + HIP_RISE;
  const isTrunk = (point: number) => partOf(point) === "torso" || partOf(point).startsWith("leg");
  loops.push(seamLoop(position, index, { at: new Vector3(0, hipY, 0), axis: new Vector3(0, 1, 0), reach: HIP_REACH, isOn: isTrunk }));
  return loops.filter((loop): loop is Vector3[] => loop !== null);
}
