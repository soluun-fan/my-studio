import { DEEL_DEMO_INPUT } from "@/lib/deel/deelDemoInput";
import { deelInputSchema } from "@/lib/deel/deelInputSchema";
import type { DeelInput } from "@/types/deel";
import { DEEL_FIELDS } from "./deelFields";

export type DeelFieldKey = (typeof DEEL_FIELDS)[number]["key"];
export type DeelFormValues = Record<DeelFieldKey, string>;
export type DeelFieldError = "notNumber" | "outOfRange";
type DeelForm = { input: DeelInput | null; heightCm: number | null; errors: Partial<Record<DeelFieldKey, DeelFieldError>> };

/**
 * Reads the typed centimetres (a comma counts as a decimal point) into the draft's input and the wearer's height. Empty
 * optional fields take their shown fallback; every value is then checked against `deelInputSchema`.
 */
export function readDeelForm(values: DeelFormValues): DeelForm {
  const errors: DeelForm["errors"] = {};
  const numbers = {} as Record<DeelFieldKey, number>;

  for (const field of DEEL_FIELDS) {
    const typed = values[field.key].trim().replace(",", ".");
    if (!typed && field.fallback !== null) {
      numbers[field.key] = field.fallback;
      continue;
    }
    const value = Number(typed);
    if (!typed || !Number.isFinite(value)) errors[field.key] = "notNumber";
    else if (value < field.min || value > field.max) errors[field.key] = "outOfRange";
    else numbers[field.key] = value;
  }
  if (Object.keys(errors).length > 0) return { input: null, heightCm: null, errors };

  const parsed = deelInputSchema.safeParse({
    measurements: { length: numbers.length, sleeve: numbers.sleeve, bust: numbers.bust, hip: numbers.hip, neck: numbers.neck, wrist: numbers.wrist },
    options: { ...DEEL_DEMO_INPUT.options, napeToWaist: numbers.napeToWaist, waistToHip: numbers.waistToHip },
  });
  if (!parsed.success) return { input: null, heightCm: null, errors: { length: "outOfRange" } };
  return { input: parsed.data, heightCm: numbers.height, errors };
}
