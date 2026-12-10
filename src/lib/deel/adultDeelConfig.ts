import type { AdultDeelMeasurements } from "./adultDeelTypes";

export const ADULT_DEEL_CONFIG = {
  defaults: {
    chest: 100,
    waist: 86,
    hip: 102,
    shoulder: 44,
    backLength: 43,
    garmentLength: 132,
    sleeveLength: 62,
    upperArm: 34,
    wrist: 18,
    neck: 39,
  } satisfies AdultDeelMeasurements,
  fields: [
    { key: "chest", min: 70, max: 160, step: 1 },
    { key: "waist", min: 55, max: 150, step: 1 },
    { key: "hip", min: 75, max: 170, step: 1 },
    { key: "shoulder", min: 30, max: 60, step: 0.5 },
    { key: "backLength", min: 30, max: 60, step: 0.5 },
    { key: "garmentLength", min: 90, max: 170, step: 1 },
    { key: "sleeveLength", min: 40, max: 90, step: 1 },
    { key: "upperArm", min: 20, max: 60, step: 1 },
    { key: "wrist", min: 12, max: 30, step: 0.5 },
    { key: "neck", min: 28, max: 55, step: 0.5 },
  ] satisfies { key: keyof AdultDeelMeasurements; min: number; max: number; step: number }[],
  seamAllowance: 1.2,
  overlap: 12,
  gap: 8,
};
