import type { DeelInput } from "@/types/deel";

/**
 * Starting entries until the wearer types their own, in cm. Bust 92 and the options are the source's worked example
 * (OYU 2:44, 4:35–4:56, 8:32); the other measurements are an example woman, not from the source.
 */
export const DEEL_DEMO_INPUT: DeelInput = {
  measurements: { length: 120, sleeve: 76, bust: 92, hip: 98, neck: 36 },
  options: { fittedWaist: false, napeToWaist: 42, waistToHip: 23, engerWidth: 11 },
};
