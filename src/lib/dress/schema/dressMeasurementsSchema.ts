import { z } from "zod";

const mm = z.number().positive().finite();

/**
 * A measurement profile in mm (SPEC §6.2, docs/drafting/measurements.md §1).
 * `dart` and `armscyeDepth` are derived values (overridable in Pro); the rest are body measurements.
 */
export const dressMeasurementsSchema = z.object({
  height: mm,
  bust: mm,
  waist: mm,
  hips: mm,
  backWidth: mm,
  chest: mm,
  shoulder: mm,
  neck: mm,
  topArm: mm,
  wrist: mm,
  napeToWaist: mm,
  frontShoulderToWaist: mm,
  waistToHip: mm,
  waistToKnee: mm,
  waistToFloor: mm,
  sleeveLength: mm,
  dart: mm,
  armscyeDepth: mm,
  highHip: mm.optional(),
  napeToBustPoint: mm.optional(),
  elbow: mm.optional(),
});
