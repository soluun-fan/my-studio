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
  // The deel draft's own ranges (`deelInputSchema`); chest is its bust, sleeve runs from centre back to the wrist.
  deel: [
    { key: "chest", min: 70, max: 150 },
    { key: "hip", min: 70, max: 160 },
    { key: "length", min: 90, max: 160 },
    { key: "sleeve", min: 50, max: 100 },
  ],
  // The overgarment block's own inputs (D-60): bust, the finished length from the neck point, the sleeve from the shoulder.
  jacket: [
    { key: "chest", min: 70, max: 150 },
    { key: "hip", min: 75, max: 155 },
    { key: "length", min: 48, max: 95 },
    { key: "sleeve", min: 40, max: 72 },
  ],
  // The хантааз (D-98) on the same block: bust and the finished length from the neck point; no sleeves. Its shoulder width across
  // the back (D-106) is optional: unmeasured, the block takes the chart's (`measurementOf`).
  vest: [
    { key: "chest", min: 70, max: 150 },
    { key: "shoulder", min: 32, max: 52 },
    { key: "length", min: 40, max: 90 },
  ],
};
