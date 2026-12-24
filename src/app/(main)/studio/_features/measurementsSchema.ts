import { z } from "zod";
import { KIND_MEASUREMENT_FIELDS } from "@/lib/pattern/kindMeasurementFields";
import type { MeasurementKey } from "@/types/pattern";

/** The widest range any garment allows for a measurement (a trouser length reaches 115 cm, a skirt's 100). */
const range = (key: MeasurementKey) => {
  const fields = Object.values(KIND_MEASUREMENT_FIELDS).flatMap((list) => list.filter((candidate) => candidate.key === key));
  return z.number().min(Math.min(...fields.map((field) => field.min))).max(Math.max(...fields.map((field) => field.max)));
};

/** Measurements within some garment's slider ranges. `specSchema` then holds each garment to its own ranges. */
export const measurementsSchema = z.object({ chest: range("chest"), waist: range("waist"), hip: range("hip"), length: range("length"), sleeve: range("sleeve"), shoulder: range("shoulder").optional() });
