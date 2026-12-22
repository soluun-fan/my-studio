import { Vector3 } from "three";
import type { ArmRig } from "@/types/garment3d";

/** How far (radians) arms are held out while the mannequin is dressed: clear of the body, as far as a sleeve allows. */
const SPREAD = 0.87;
/**
 * A deel's sleeves are cut in one with its body, nearly level (a T): sewn on arms held at 0.87 its underarm corner C3 was
 * crushed into the armpit and the cloth crossed itself there. 1.15 is about the shoulder's slope: 0 crossings after sewing
 * for bust/waist/hip 88/70/94 to 120/110/126 (Terminal 1 probe, 2026-12-21).
 */
const DEEL_SPREAD = 1.15;

/** The same arm held straight and well out to the side, the way a mannequin stands while it is dressed. */
export function spreadArm({ side, joint, elbow, wrist, hand, radii }: ArmRig, isDeel = false): ArmRig {
  const angle = isDeel ? DEEL_SPREAD : SPREAD;
  const out = new Vector3(side * Math.sin(angle), -Math.cos(angle), 0);
  const at = (distance: number) => joint.clone().addScaledVector(out, distance);
  const upper = joint.distanceTo(elbow), lower = upper + elbow.distanceTo(wrist);
  return { side, joint, radii, elbow: at(upper), wrist: at(lower), hand: at(lower + wrist.distanceTo(hand)) };
}
