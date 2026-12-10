import { BODY_HEIGHT_CM } from "@/lib/constants";
import { deelInputSchema } from "@/lib/deel/deelInputSchema";

export type DeelMeasureKey = "height" | "bust" | "hip" | "length" | "sleeve";

const { shape } = deelInputSchema.shape.measurements;
const rangeOf = (schema: { minValue: number | null; maxValue: number | null }) => ({ min: schema.minValue ?? 0, max: schema.maxValue ?? 999 });

/** The five measurements asked before the deel is drafted, with the limits of `deelInputSchema` (height: the mannequin's). */
export const DEEL_MEASURE_FIELDS: { key: DeelMeasureKey; min: number; max: number }[] = [
  { key: "height", min: BODY_HEIGHT_CM.min, max: BODY_HEIGHT_CM.max },
  { key: "bust", ...rangeOf(shape.bust) },
  { key: "hip", ...rangeOf(shape.hip) },
  { key: "length", ...rangeOf(shape.length) },
  { key: "sleeve", ...rangeOf(shape.sleeve) },
];
