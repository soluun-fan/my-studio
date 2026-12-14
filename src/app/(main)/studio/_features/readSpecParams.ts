import { z } from "zod";
import { DEFAULT_SPEC, GARMENT_KINDS } from "@/lib/constants";
import { KIND_MEASUREMENT_FIELDS } from "@/lib/pattern/kindMeasurementFields";
import type { GarmentSpec, MeasurementKey } from "@/types/pattern";

const specParamsSchema = z.object({
  garment: z.enum(GARMENT_KINDS).default("tee"),
  fit: z.enum(["slim", "regular", "oversized"]),
  neckline: z.enum(["crew", "vneck"]),
  sleeve: z.coerce.number(),
  length: z.coerce.number(),
});

/**
 * The garment from a `?garment=&fit=&neckline=&sleeve=&length=` link (made by `studioSpecHref`, e.g. after a photo
 * reading), on top of the default measurements. A link without `garment` is a tee. Undefined when any value is
 * missing or outside the range its garment allows.
 */
export function readSpecParams(params: Record<string, string | string[] | undefined>): GarmentSpec | undefined {
  const parsed = specParamsSchema.safeParse(params);
  if (!parsed.success) return undefined;
  const { garment, fit, neckline, sleeve, length } = parsed.data;
  const isInRange = (key: MeasurementKey, value: number) => {
    const field = KIND_MEASUREMENT_FIELDS[garment].find((candidate) => candidate.key === key);
    return !field || (value >= field.min && value <= field.max);
  };
  if (!isInRange("length", length) || (garment === "tee" && !isInRange("sleeve", sleeve))) return undefined;
  return {
    kind: garment,
    style: { ...DEFAULT_SPEC.style, fit, neckline },
    measurements: { ...DEFAULT_SPEC.measurements, sleeve: garment === "tee" ? sleeve : DEFAULT_SPEC.measurements.sleeve, length },
  };
}
