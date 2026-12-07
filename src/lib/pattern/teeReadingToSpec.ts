import { TEE_PHOTO_LENGTHS_CM } from "@/lib/pattern/teePhotoLengths";
import type { TeePhotoReading } from "@/types/ai";
import type { GarmentSpec } from "@/types/pattern";

/**
 * Applies a photo reading to a tee spec: fit, neckline, a named sleeve length, and a body length for cropped or
 * longline tees. A hip-length tee keeps the spec's own length; chest, waist and hip are never touched.
 */
export function teeReadingToSpec(reading: TeePhotoReading, spec: GarmentSpec): GarmentSpec {
  const bodyLength = reading.bodyLength.value;
  return {
    style: { ...spec.style, fit: reading.fit.value, neckline: reading.neckline.value },
    measurements: {
      ...spec.measurements,
      sleeve: TEE_PHOTO_LENGTHS_CM.sleeve[reading.sleeve.value],
      length: bodyLength === "regular" ? spec.measurements.length : TEE_PHOTO_LENGTHS_CM.body[bodyLength],
    },
  };
}
