import { ADULT_DEEL_CONFIG } from "@/lib/deel/adultDeelConfig";
import { draftAdultDeel } from "@/lib/deel/adultDeel";
import type { AdultDeelMeasurements } from "@/lib/deel/adultDeelTypes";
import type { DeelInput } from "@/types/deel";

export function adultDeelPrototypeOf(input: DeelInput) {
  const placeholders = ADULT_DEEL_CONFIG.defaults;
  const { measurements, options } = input;
  const prototypeMeasurements: AdultDeelMeasurements = {
    chest: measurements.bust,
    waist: placeholders.waist,
    hip: measurements.hip,
    shoulder: placeholders.shoulder,
    backLength: options.napeToWaist,
    garmentLength: measurements.length,
    sleeveLength: measurements.sleeve,
    upperArm: placeholders.upperArm,
    wrist: placeholders.wrist,
    neck: measurements.neck,
  };

  return draftAdultDeel(prototypeMeasurements);
}
