import { MEASUREMENT_FIELDS } from "@/lib/constants";
import { KIND_MEASURE_QUESTIONS } from "@/lib/pattern/kindMeasureQuestions";
import { KIND_MEASUREMENT_FIELDS } from "@/lib/pattern/kindMeasurementFields";
import type { GarmentKind, MeasurementKey, Wearer, WizardField, WizardFieldId } from "@/types/pattern";

/** The garment's own range for a measurement it takes; the studio's general one otherwise (a girth for the avatar only). */
const range = (key: MeasurementKey, kind: GarmentKind) => {
  const found = KIND_MEASUREMENT_FIELDS[kind].find((candidate) => candidate.key === key) ?? MEASUREMENT_FIELDS.find((candidate) => candidate.key === key);
  return { min: found?.min ?? 0, max: found?.max ?? 0 };
};
const field = (id: WizardFieldId, key: MeasurementKey, kind: GarmentKind): WizardField => ({ id, key, ...range(key, kind) });

/** Where each girth is taken: EN 13402-1 measures women at the bust, men at the chest over the shoulder blades. */
const GIRTH_IDS: Record<Wearer, Partial<Record<MeasurementKey, WizardFieldId>>> = {
  woman: { chest: "bust", waist: "waistWoman", hip: "hip" },
  man: { chest: "chest", waist: "waistMan", hip: "seat" },
};

/** The garment's own measurement's question: a хантааз's shoulder width (D-106), a length, a sleeve. */
const garmentIdOf = (key: MeasurementKey, kind: GarmentKind, isLongSleeve: boolean): WizardFieldId =>
  key === "shoulder" ? "shoulderWidth" : key === "sleeve" ? sleeveIdOf(kind, isLongSleeve) : "length";

/** A deel's sleeve runs from the centre back; a jacket's to the wrist; a tee's to its end, short or long as its style is. */
const sleeveIdOf = (kind: GarmentKind, isLongSleeve: boolean): WizardFieldId =>
  kind === "deel" ? "sleeveDeel" : kind === "jacket" || isLongSleeve ? "sleeveLong" : "sleeveShort";

/**
 * Questions for a dialog step, for the garment being made (D-105, `KIND_MEASURE_QUESTIONS`): the girths its draft reads, then its
 * own measurements (a хантааз's shoulder width, garment lengths, so a tee's sleeve question follows its style). A garment without a sleeve length is never asked one.
 */
export function wizardFields(step: "body" | "lengths", wearer: Wearer, kind: GarmentKind, isLongSleeve: boolean): WizardField[] {
  const questions = KIND_MEASURE_QUESTIONS[kind];
  if (step === "lengths") return questions.garment.map((key) => field(garmentIdOf(key, kind, isLongSleeve), key, kind));
  return questions.girths.flatMap((key) => { const id = GIRTH_IDS[wearer][key]; return id ? [field(id, key, kind)] : []; });
}
