import type { DeelInput } from "@/types/deel";
import type { GarmentSpec } from "@/types/pattern";
import { DEEL_DEMO_INPUT } from "./deelDemoInput";

/**
 * What the deel draft takes (`draftDeel`), from the studio's spec: bust (the Size tab's chest), hip, length and sleeve from the
 * spec's measurements, so the Size sliders change the deel; neck, wrist and the maker's options from `spec.deel`, or the demo
 * wearer's until there are any. 2D (`draftDeelPattern`) and 3D (`deelDesign`) both draft from this.
 */
export function deelInputOf(spec: GarmentSpec): DeelInput {
  const own = spec.deel ?? DEEL_DEMO_INPUT, { chest, hip, length, sleeve } = spec.measurements;
  return { measurements: { ...own.measurements, bust: chest, hip, length, sleeve }, options: own.options };
}
