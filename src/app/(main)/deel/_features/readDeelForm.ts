import { DEEL_DEMO_INPUT } from "@/lib/deel/deelDemoInput";
import { deelInputSchema } from "@/lib/deel/deelInputSchema";
import type { DeelInput } from "@/types/deel";
import { DEEL_FIELDS } from "./deelFields";

export type DeelFieldKey = (typeof DEEL_FIELDS)[number]["key"];
export type DeelFormValues = Record<DeelFieldKey, string>;
export type DeelFieldError = "notNumber" | "outOfRange";

/**
 * Reads the typed centimetres (a comma counts as a decimal point) into the draft's input. Empty optional fields take
 * the source's example; every value is then checked against `deelInputSchema`. Returns the input or the field errors.
 */
export function readDeelForm(values: DeelFormValues): { input: DeelInput | null; errors: Partial<Record<DeelFieldKey, DeelFieldError>> } {
  const errors: Partial<Record<DeelFieldKey, DeelFieldError>> = {};
  const numbers = {} as Record<DeelFieldKey, number>;

  for (const field of DEEL_FIELDS) {
    const typed = values[field.key].trim().replace(",", ".");
    if (!typed && !field.required) {
      numbers[field.key] = field.key === "wrist" ? DEEL_DEMO_INPUT.measurements.wrist : DEEL_DEMO_INPUT.options[field.key as "napeToWaist" | "waistToHip"];
      continue;
    }
    const value = Number(typed);
    if (!typed || !Number.isFinite(value)) errors[field.key] = "notNumber";
    else if (value < field.min || value > field.max) errors[field.key] = "outOfRange";
    else numbers[field.key] = value;
  }
  if (Object.keys(errors).length > 0) return { input: null, errors };

  const parsed = deelInputSchema.safeParse({
    measurements: { length: numbers.length, sleeve: numbers.sleeve, bust: numbers.bust, hip: numbers.hip, neck: numbers.neck, wrist: numbers.wrist },
    options: { ...DEEL_DEMO_INPUT.options, napeToWaist: numbers.napeToWaist, waistToHip: numbers.waistToHip },
  });
  return parsed.success ? { input: parsed.data, errors } : { input: null, errors: { length: "outOfRange" } };
}
