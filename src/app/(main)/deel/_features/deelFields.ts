import { BODY_HEIGHT_CM } from "@/lib/constants";
import { DEEL_DEMO_INPUT } from "@/lib/deel/deelDemoInput";
import { deelInputSchema } from "@/lib/deel/deelInputSchema";

const { measurements, options } = deelInputSchema.shape;
const range = (schema: { minValue: number | null; maxValue: number | null }) => ({ min: schema.minValue ?? 0, max: schema.maxValue ?? 999 });
const { neck, wrist } = DEEL_DEMO_INPUT.measurements;

/**
 * The measurements the generator asks for, with the limits of `deelInputSchema`. The five required ones are shown
 * first; height sizes the 3D mannequin only. The others may be left empty: their `fallback` (the source's worked
 * example, shown greyed in the field) is used then, never a hidden guess.
 */
export const DEEL_FIELDS = [
  { key: "height", required: true, fallback: null, min: BODY_HEIGHT_CM.min, max: BODY_HEIGHT_CM.max },
  { key: "bust", required: true, fallback: null, ...range(measurements.shape.bust) },
  { key: "hip", required: true, fallback: null, ...range(measurements.shape.hip) },
  { key: "length", required: true, fallback: null, ...range(measurements.shape.length) },
  { key: "sleeve", required: true, fallback: null, ...range(measurements.shape.sleeve) },
  { key: "neck", required: false, fallback: neck, ...range(measurements.shape.neck) },
  { key: "wrist", required: false, fallback: wrist, ...range(measurements.shape.wrist.unwrap()) },
  { key: "napeToWaist", required: false, fallback: DEEL_DEMO_INPUT.options.napeToWaist, ...range(options.shape.napeToWaist) },
  { key: "waistToHip", required: false, fallback: DEEL_DEMO_INPUT.options.waistToHip, ...range(options.shape.waistToHip) },
] as const;
