import { Vector3 } from "three";
import type { TorsoProfile } from "@/types/garment3d";
import { dressFormPoint } from "./dressFormPoint";

/** Tapes sit this share proud of the linen so they never z-fight with it. */
const TAPE_LIFT = 1.003;
const FRONT_PRINCESS = 0.42;
const BACK_PRINCESS = Math.PI - 0.5;

/**
 * Style tapes of a tailor's dress form: centre front and back (hem to neck), princess lines front and back and the
 * side seams (hem to shoulder), and a waist tape all round.
 */
export function dressFormTapeLines(profile: TorsoProfile): Vector3[][] {
  const vertical = (theta: number, topY: number) =>
    Array.from({ length: 49 }, (_, i) => {
      const y = profile.hemY + 0.004 + ((topY - profile.hemY - 0.004) * i) / 48;
      return new Vector3(...dressFormPoint(profile, theta, y, TAPE_LIFT));
    });
  const shoulderTop = profile.shoulderY + 0.01;
  const waist = Array.from({ length: 97 }, (_, i) => new Vector3(...dressFormPoint(profile, -Math.PI + (i / 96) * Math.PI * 2, profile.waistY, TAPE_LIFT)));

  return [
    vertical(0, profile.neckY - 0.002),
    vertical(Math.PI, profile.neckY - 0.002),
    ...[FRONT_PRINCESS, -FRONT_PRINCESS, BACK_PRINCESS, -BACK_PRINCESS, Math.PI / 2, -Math.PI / 2].map((theta) => vertical(theta, shoulderTop)),
    waist,
  ];
}
