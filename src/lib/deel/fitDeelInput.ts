import type { DeelInput } from "@/types/deel";
import type { DeelFit } from "@/types/deelPattern";
import { DEEL_PATTERN_SETTINGS } from "./deelPatternSettings";

/**
 * Turns the wearer's measurements and fit choice into the draft's input, leaving the source's formulas untouched.
 * slim → the source's fitted-waist option (OYU 6:05–6:43); regular → the source as written; loose → drafted as if the
 * bust were `looseBustEase` cm larger (our assumption, not from the source).
 */
export function fitDeelInput(input: DeelInput, fit: DeelFit): DeelInput {
  const { measurements, options } = input;
  if (fit === "slim") return { measurements, options: { ...options, fittedWaist: true } };
  if (fit === "regular") return { measurements, options: { ...options, fittedWaist: false } };
  return {
    measurements: { ...measurements, bust: measurements.bust + DEEL_PATTERN_SETTINGS.looseBustEase },
    options: { ...options, fittedWaist: false },
  };
}
