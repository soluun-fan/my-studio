import type { GarmentKind, MeasurementKey } from "@/types/pattern";

/**
 * What «Хэнд зориулах вэ?» asks for each garment (D-105), the one list of it: the girths on its body page (they build the avatar)
 * and the garment's own measurements on its last page (they go into the pattern: lengths, and the хантааз's shoulder width,
 * D-106). Only measurements the garment's draft reads are asked (`tests/studio/measureQuestions.test.ts` drafts each garment
 * with each one changed); a garment without a sleeve length asks none. The owner set the tee's and the хантааз's (2026-12-24);
 * their ranges are `KIND_MEASUREMENT_FIELDS`'.
 */
export const KIND_MEASURE_QUESTIONS: Record<GarmentKind, { girths: MeasurementKey[]; garment: MeasurementKey[] }> = {
  tee: { girths: ["chest"], garment: ["length", "sleeve"] },
  dress: { girths: ["chest", "waist", "hip"], garment: ["length"] },
  skirt: { girths: ["waist", "hip"], garment: ["length"] },
  // The trousers' elastic waist is drafted from the hip; the waist is not read.
  pants: { girths: ["hip"], garment: ["length"] },
  deel: { girths: ["chest"], garment: ["length", "sleeve"] },
  jacket: { girths: ["chest"], garment: ["length", "sleeve"] },
  vest: { girths: ["chest"], garment: ["shoulder", "length"] },
};
