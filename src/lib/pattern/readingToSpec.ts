import { KIND_PHOTO_LENGTHS_CM } from "@/lib/pattern/kindPhotoLengths";
import { TEE_PHOTO_LENGTHS_CM } from "@/lib/pattern/teePhotoLengths";
import type { TeePhotoReading } from "@/types/ai";
import type { GarmentSpec, StyleOptions } from "@/types/pattern";

/** A dress's neckline and skirt as read, with a sash when a belt was seen (D-38). */
const dressStyle = ({ neckline, skirtShape, details }: TeePhotoReading): Partial<StyleOptions> => ({
  neckline: neckline.value === "off_shoulder" ? "offShoulder" : neckline.value,
  ...(skirtShape.value !== "straight" && { skirt: skirtShape.value }),
  ...(details.includes("belt") && { hasSash: true }),
});

/**
 * Applies a photo reading to a spec. A tee takes fit, neckline, a named sleeve length and a body length (hip length
 * keeps the spec's own); a dress, skirt or pair of trousers takes its fit and a named length, a dress also its neckline,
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
    // A collar seen on a tee opens as the polo, the collar the studio drafts (D-49).
    style: { ...style, neckline: neck === "vneck" ? "vneck" : "crew", ...(reading.details.includes("collar") ? { collar: "polo" as const } : { collar: undefined }) },
    measurements: {
      ...spec.measurements,
      sleeve: TEE_PHOTO_LENGTHS_CM.sleeve[reading.sleeve.value],
      length: bodyLength === "regular" ? spec.measurements.length : TEE_PHOTO_LENGTHS_CM.body[bodyLength],
    },
  };
}
