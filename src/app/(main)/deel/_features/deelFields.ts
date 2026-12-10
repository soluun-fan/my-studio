import { deelInputSchema } from "@/lib/deel/deelInputSchema";

const { measurements, options } = deelInputSchema.shape;
const range = (schema: { minValue: number | null; maxValue: number | null }) => ({ min: schema.minValue ?? 0, max: schema.maxValue ?? 999 });

/**
 * The measurements the generator asks for: exactly what `draftDeel` uses (docs/drafting/deel.md §1, §2 step 9), with
 * the limits of `deelInputSchema`. The two options may be left empty: the source's worked example is used then.
 */
export const DEEL_FIELDS = [
  { key: "length", required: true, ...range(measurements.shape.length) },
  { key: "sleeve", required: true, ...range(measurements.shape.sleeve) },
  { key: "bust", required: true, ...range(measurements.shape.bust) },
  { key: "hip", required: true, ...range(measurements.shape.hip) },
  { key: "neck", required: true, ...range(measurements.shape.neck) },
  { key: "wrist", required: false, ...range(measurements.shape.wrist.unwrap()) },
  { key: "napeToWaist", required: false, ...range(options.shape.napeToWaist) },
  { key: "waistToHip", required: false, ...range(options.shape.waistToHip) },
] as const;
