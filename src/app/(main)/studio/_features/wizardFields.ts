import { MEASUREMENT_FIELDS } from "@/lib/constants";
import type { MeasurementKey, Wearer, WizardField, WizardFieldId } from "@/types/pattern";

const range = (key: MeasurementKey) => {
  const found = MEASUREMENT_FIELDS.find((candidate) => candidate.key === key);
  return { min: found?.min ?? 0, max: found?.max ?? 0 };
};
const field = (id: WizardFieldId, key: MeasurementKey): WizardField => ({ id, key, ...range(key) });

/**
 * Questions for a dialog step. Body girths follow EN 13402-1: women are measured at the bust, men at the chest
 * over the shoulder blades.
 * Lengths are garment lengths, so the sleeve question depends on the chosen style (short or long sleeve).
 */
export function wizardFields(step: "body" | "lengths", wearer: Wearer, isLongSleeve: boolean): WizardField[] {
  if (step === "lengths") return [field("length", "length"), field(isLongSleeve ? "sleeveLong" : "sleeveShort", "sleeve")];
  if (wearer === "man") return [field("chest", "chest"), field("waistMan", "waist"), field("seat", "hip")];
  return [field("bust", "chest"), field("waistWoman", "waist"), field("hip", "hip")];
}
