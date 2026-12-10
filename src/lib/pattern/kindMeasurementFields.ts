import { MEASUREMENT_FIELDS } from "@/lib/constants";
import type { GarmentKind, MeasurementKey } from "@/types/pattern";

/** Sliders each garment needs, with the range each allows (the length range differs a lot between garments). */
export const KIND_MEASUREMENT_FIELDS: Record<GarmentKind, { key: MeasurementKey; min: number; max: number }[]> = {
  tee: MEASUREMENT_FIELDS,
  dress: [
    { key: "chest", min: 70, max: 150 },
    { key: "waist", min: 55, max: 140 },
    { key: "hip", min: 75, max: 155 },
    { key: "length", min: 80, max: 140 },
  ],
  skirt: [
    { key: "waist", min: 55, max: 140 },
    { key: "hip", min: 75, max: 155 },
    { key: "length", min: 30, max: 100 },
  ],
  pants: [
    { key: "waist", min: 55, max: 140 },
    { key: "hip", min: 75, max: 155 },
    { key: "length", min: 40, max: 115 },
  ],
  // The deel's own form sets these (deelInputSchema); the waist is the wearer's, for the mannequin.
  deel: [
    { key: "chest", min: 70, max: 150 },
    { key: "waist", min: 55, max: 140 },
    { key: "hip", min: 70, max: 160 },
    { key: "length", min: 90, max: 160 },
    { key: "sleeve", min: 50, max: 100 },
  ],
};
