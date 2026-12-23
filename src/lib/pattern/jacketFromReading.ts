import type { TeePhotoReading } from "@/types/ai";
import type { Collar } from "@/types/collar";
import type { GarmentSpec, StyleOptions } from "@/types/pattern";
import { garmentTypeMakeOf } from "./garmentTypeMakeOf";
import { JACKET_SLEEVE_CM } from "./jacketSleeve";
import { KIND_PHOTO_LENGTHS_CM } from "./kindPhotoLengths";
import { TEE_PHOTO_LENGTHS_CM } from "./teePhotoLengths";

/** The collar a jacket is drafted with for what was read: lapels and folded collars open as the shirt collar, no collar as the rib band. */
function jacketCollarOf({ collar, details }: TeePhotoReading): Collar | undefined {
  if (details.includes("hood")) return "hood";
  if (details.includes("lapels") || details.includes("collar") || collar.value === "shirt" || collar.value === "polo") return "shirt";
  return collar.value === "mandarin" ? "mandarin" : undefined;
}

/**
 * A jacket read from a photo (D-60): its fit, collar, buttons if they were seen (else a zip), a chest pocket (not on a hoodie, whose
 * front pocket is another one), ribs for cuffs seen on a jacket without a folded collar (a bomber; a denim jacket's cuffs are cloth),
 * its named length and sleeve. A coat opens as the closest of these; a photo read as a blazer (`garmentType`, D-93) as the blazer (D-68).
 */
export function jacketFromReading(reading: TeePhotoReading, spec: GarmentSpec): GarmentSpec {
  // A shirt or trench coat (D-93) opens collarless: the casual jacket's shirt collar does not drape clean in their cloths yet.
  const { details, sleeve, lengthClass, fit } = reading, collar = garmentTypeMakeOf(reading.garmentType)?.isCollarless ? undefined : jacketCollarOf(reading);
  const { seamAllowance } = spec.style;
  const style: StyleOptions = {
    fit: fit.value, neckline: "crew", seamAllowance,
    ...(collar && { collar }),
    ...((details.includes("zip") || !details.includes("buttons")) && { closure: "zip" as const }),
    ...(details.includes("pockets") && collar !== "hood" && { hasPocket: true }),
    ...(details.includes("cuffs") && collar !== "shirt" && { hasCuffs: true }),
    ...(garmentTypeMakeOf(reading.garmentType)?.jacketCut && { jacketCut: "blazer" as const }),
  };
  const sleeveCm = { short: JACKET_SLEEVE_CM.shortest, three_quarter: TEE_PHOTO_LENGTHS_CM.sleeve.three_quarter, long: JACKET_SLEEVE_CM.usual }[sleeve.value];
  return { kind: "jacket", style, measurements: { ...spec.measurements, sleeve: sleeveCm, length: KIND_PHOTO_LENGTHS_CM.jacket[lengthClass.value] } };
}
