import { Vector3 } from "three";
import { fitBody } from "@/lib/body/fitBody";
import { measureBody } from "@/lib/body/measureBody";
import { VIEWER } from "@/lib/constants";
import { calcBodiceBlock } from "@/lib/pattern/calcBodiceBlock";
import type { AvatarDial, MannequinGender } from "@/types/garment3d";
import type { FittedBody } from "@/types/mannequin";
import type { Measurements } from "@/types/pattern";
import { dialWeights } from "./dialWeights";
import { loadBodyModel } from "./loadBodyModel";
import { shoulderTop } from "./shoulderTop";

/** The side of the neck stands at about this share of an adult's height. */
const NECK_SHARE = 0.855;
/** Across the shoulder (m from the centre), where its ridge is taken as the line the shoulder seam lies on. */
const SEAM_AT = 0.12;

/**
 * The human body with the given chest, waist and hip, placed where garments are arranged: the spot on its shoulder where
 * a fitted neckline starts is at the pattern's neck point and its shoulder ridge lies in the plane of the shoulder seam (z = 0).
 * Without a height (cm) it is as tall as puts its feet on the floor (y = 0); a body of a given height keeps that height and its
 * feet go where it puts them, above or below that floor; one with its own upper-arm girth (cm) has arms that size. Never depends on
 * the garment's fit. An avatar's `dials` change its proportions (see `dialWeights`).
 */
export function fitFigure(measurements: Measurements, gender: MannequinGender, height?: number, upperArm?: number, dials?: Partial<Record<AvatarDial, number>>): FittedBody {
  const { model, tape } = loadBodyModel(gender);
  const wanted = { height: height ?? (VIEWER.neckY / NECK_SHARE) * 100, bust: measurements.chest, waist: measurements.waist, hip: measurements.hip };
  const { positions, landmarks } = fitBody(model, wanted, tape, upperArm, dialWeights(dials));
  const natural = calcBodiceBlock({ measurements, style: { fit: "slim", neckline: "crew", seamAllowance: 1 } });
  const neckY = shoulderTop(model, positions, natural.neckWidth / 100).y;
  const ridgeZ = shoulderTop(model, positions, SEAM_AT).z;
  // The last few millimetres of height are taken by stretching heights only, which leaves every girth as it is.
  const stretch = height ? 1 : VIEWER.neckY / (neckY - landmarks.floorY), floorY = height ? VIEWER.neckY - (neckY - landmarks.floorY) : 0;
  for (let i = 0; i < positions.length; i += 3) {
    positions[i + 1] = (positions[i + 1] - landmarks.floorY) * stretch + floorY;
    positions[i + 2] -= ridgeZ;
  }
  const joint = (bone: string) => {
    const marker = model.joints[model.bones.find(({ name }) => name === bone)?.head ?? ""];
    const centre = new Vector3();
    for (let k = 0; k < 8; k++) centre.add(new Vector3().fromArray(positions, (marker + k) * 3));
    return centre.multiplyScalar(1 / 8);
  };
  return { model, positions, landmarks: measureBody(model, positions, tape).landmarks, joint };
}
