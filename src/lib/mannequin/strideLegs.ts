import { Quaternion, Vector3 } from "three";
import type { FittedBody } from "@/types/mannequin";
import { turnLegs } from "./turnLegs";

/**
 * A walking stride (degrees, + forward): the thigh swung from the hip, the knee bent, the foot turned at the ankle and the toes at
 * their joint. The left leg strikes with its heel, toes up; the right one pushes off behind, its heel raised and its toes flat on the floor.
 * The hips stay where they are, so the feet rise a little off the floor they stood on: the studio floor goes up with them.
 */
const STRIDE = {
  l: { thigh: 15, knee: 3, ankle: 0, toes: 0 },
  r: { thigh: -9, knee: 20, ankle: 12, toes: 17 },
};

const sagittal = (angle: number) => new Quaternion().setFromAxisAngle(new Vector3(1, 0, 0), (-angle * Math.PI) / 180);

/** Puts a standing body mid-stride: each leg bone turns about its joint, the turns adding up down the leg (`turnLegs`). */
export function strideLegs(body: Pick<FittedBody, "model" | "positions" | "joint">): void {
  const turnsOf = ({ thigh, knee, ankle, toes }: (typeof STRIDE)["l"]) =>
    [sagittal(thigh), sagittal(thigh - knee), sagittal(thigh - knee + ankle), sagittal(thigh - knee + ankle + toes)];
  turnLegs(body, { l: turnsOf(STRIDE.l), r: turnsOf(STRIDE.r) });
}
