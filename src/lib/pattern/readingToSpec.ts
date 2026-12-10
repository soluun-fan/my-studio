import { KIND_PHOTO_LENGTHS_CM } from "@/lib/pattern/kindPhotoLengths";
import { TEE_PHOTO_LENGTHS_CM } from "@/lib/pattern/teePhotoLengths";
import type { TeePhotoReading } from "@/types/ai";
import type { GarmentSpec } from "@/types/pattern";

/**
 * Applies a photo reading to a spec. A tee takes fit, neckline, a named sleeve length and a body length (hip length
 * keeps the spec's own); a dress, skirt or pair of trousers takes its fit and a named length. Chest, waist and hip are
 * never touched. A garment the studio cannot draft ("other") opens as the closest tee.
 */
export function readingToSpec(reading: TeePhotoReading, spec: GarmentSpec): GarmentSpec {
  // A deel is drafted on /deel; should one ever reach the studio it opens, like "other", as the closest tee.
  const kind = reading.garment === "other" || reading.garment === "deel" ? "tee" : reading.garment;
  const style = { ...spec.style, fit: reading.fit.value };

  if (kind !== "tee") {
    const length = KIND_PHOTO_LENGTHS_CM[kind][reading.lengthClass.value];
    return {
      kind,
      style: kind === "dress" ? { ...style, neckline: reading.neckline.value } : style,
      measurements: { ...spec.measurements, length },
    };
  }

  const bodyLength = reading.bodyLength.value;
  return {
    kind: "tee",
    style: { ...style, neckline: reading.neckline.value },
    measurements: {
      ...spec.measurements,
      sleeve: TEE_PHOTO_LENGTHS_CM.sleeve[reading.sleeve.value],
      length: bodyLength === "regular" ? spec.measurements.length : TEE_PHOTO_LENGTHS_CM.body[bodyLength],
    },
  };
}
