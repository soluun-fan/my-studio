import { z } from "zod";
import { DEFAULT_SPEC, MEASUREMENT_FIELDS } from "@/lib/constants";
import type { GarmentSpec, MeasurementKey } from "@/types/pattern";

const measurement = (key: MeasurementKey) => {
  const field = MEASUREMENT_FIELDS.find((candidate) => candidate.key === key);
  return z.coerce.number().min(field?.min ?? 0).max(field?.max ?? 0);
};

const specParamsSchema = z.object({
  fit: z.enum(["slim", "regular", "oversized"]),
  neckline: z.enum(["crew", "vneck"]),
  sleeve: measurement("sleeve"),
  length: measurement("length"),
});

/**
 * The tee from a `?fit=&neckline=&sleeve=&length=` link (made by `studioSpecHref`, e.g. after a photo reading),
 * on top of the default measurements. Undefined when any value is missing or out of range.
 */
export function readSpecParams(params: Record<string, string | string[] | undefined>): GarmentSpec | undefined {
  const parsed = specParamsSchema.safeParse(params);
  if (!parsed.success) return undefined;
  const { fit, neckline, sleeve, length } = parsed.data;
  return {
    style: { ...DEFAULT_SPEC.style, fit, neckline },
    measurements: { ...DEFAULT_SPEC.measurements, sleeve, length },
  };
}
