import { KIND_PHOTO_LENGTHS_CM } from "@/lib/pattern/kindPhotoLengths";
import { TEE_PHOTO_LENGTHS_CM } from "@/lib/pattern/teePhotoLengths";
import type { TeePhotoReading } from "@/types/ai";
import type { Collar } from "@/types/collar";
import type { GarmentSpec, StyleOptions } from "@/types/pattern";

/** A dress's neckline and skirt as read, with a sash when a belt was seen (D-38). */
const dressStyle = ({ neckline, skirtShape, details }: TeePhotoReading): Partial<StyleOptions> => ({
  neckline: neckline.value === "off_shoulder" ? "offShoulder" : neckline.value,
  ...(skirtShape.value !== "straight" && { skirt: skirtShape.value }),
  ...(details.includes("belt") && { hasSash: true }),
});

/** The collar read (plan E1); a collar named only among the details opens as the polo, the closest of the three (D-49). */
const collarOf = ({ collar, details }: TeePhotoReading): Collar | undefined =>
  collar.value !== "none" ? collar.value : details.includes("collar") ? "polo" : undefined;

/**
 * Applies a photo reading to a spec. A tee takes fit, neckline, a named sleeve length and a body length (hip length
 * keeps the spec's own), its collar, hem line and side slits; a dress, skirt or pair of trousers takes its fit and a named length, a dress also its neckline,
 * skirt and sash. Chest, waist and hip are
 * never touched. A garment the studio cannot draft
 * ("other") opens as the closest tee.
 */
export function readingToSpec(reading: TeePhotoReading, spec: GarmentSpec): GarmentSpec {
  const kind = reading.garment === "other" ? "tee" : reading.garment;
  const style = { ...spec.style, fit: reading.fit.value };

  if (kind !== "tee") {
    const length = KIND_PHOTO_LENGTHS_CM[kind][reading.lengthClass.value];
    return {
      kind,
      style: kind === "dress" ? { ...style, ...dressStyle(reading) } : style,
      measurements: { ...spec.measurements, length },
    };
  }

  // A tee keeps a crew or V neck; the open necklines are a dress's (the closest tee neck is the round one).
  const neck = reading.neckline.value, bodyLength = reading.bodyLength.value;
  return {
    kind: "tee",
    style: {
      ...style, neckline: neck === "vneck" ? "vneck" : "crew", collar: collarOf(reading),
      // The hem line and slits read (D-52); a level, closed hem leaves both out, as a tee drafted before them.
      hem: { straight: undefined, shirttail: "shirttail" as const, high_low: "highLow" as const }[reading.hem.value],
      hasSideSlits: reading.sideSlits.value === "slits" || undefined,
    },
    measurements: {
      ...spec.measurements,
      sleeve: TEE_PHOTO_LENGTHS_CM.sleeve[reading.sleeve.value],
      length: bodyLength === "regular" ? spec.measurements.length : TEE_PHOTO_LENGTHS_CM.body[bodyLength],
    },
  };
}
