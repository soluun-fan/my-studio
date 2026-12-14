import { Vector3 } from "three";
import { fitBody, type BodyDetails } from "@/lib/body/fitBody";
import { measureBody } from "@/lib/body/measureBody";
import { measureDetails } from "@/lib/body/measureDetails";
import { measureUpperArm } from "@/lib/body/measureUpperArm";
import { VIEWER } from "@/lib/constants";
import { calcBodiceBlock } from "@/lib/pattern/calcBodiceBlock";
import type { MannequinGender } from "@/types/garment3d";
import type { FittedBody } from "@/types/mannequin";
import type { Measurements } from "@/types/pattern";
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
 * feet go where it puts them, above or below that floor. `details`: the avatar's own detail measurements (cm; upper arm, inseam,
 * shoulder…), each kept, the rest following the usual shape; `muscle` its build (0.5 average). Never depends on the garment's fit. `measures` is what a tape reads on it.
 */
export function fitFigure(measurements: Measurements, gender: MannequinGender, height?: number, details?: BodyDetails, muscle?: number): FittedBody {
  const { model, tape } = loadBodyModel(gender);
  const wanted = { height: height ?? (VIEWER.neckY / NECK_SHARE) * 100, bust: measurements.chest, waist: measurements.waist, hip: measurements.hip };
  const { positions, landmarks } = fitBody(model, wanted, tape, details, muscle);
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
  const stood = measureBody(model, positions, tape);
  const measures = { ...stood.measurements, ...measureDetails(model, positions, stood.landmarks), upperArm: measureUpperArm(model, positions, tape.arm) };
  return { model, positions, landmarks: stood.landmarks, measures, joint };
}
