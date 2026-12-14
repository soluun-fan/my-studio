import { z } from "zod";
import { MEASUREMENT_FIELDS } from "@/lib/constants";
import type { MeasurementKey } from "@/types/pattern";

const range = (key: MeasurementKey) => {
  const field = MEASUREMENT_FIELDS.find((candidate) => candidate.key === key);
  return z.number().min(field?.min ?? 0).max(field?.max ?? 0);
};

/** Measurements within the sliders' ranges. */
export const measurementsSchema = z.object({ chest: range("chest"), waist: range("waist"), hip: range("hip"), length: range("length"), sleeve: range("sleeve") });
