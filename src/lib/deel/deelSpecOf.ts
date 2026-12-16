import { DEFAULT_SPEC } from "@/lib/constants";
import type { DeelInput } from "@/types/deel";
import type { GarmentSpec } from "@/types/pattern";

/**
 * The deel as a garment the 3D engine drapes: its own entries in `deel`, and the body measurements the mannequin is fitted to.
 * The deel form has no waist, so it comes from the wearer's other measurements (`waist`, cm). Its `kind` is "dress" (hangs from the
 * neck, long, so a dress form is cut at its longest) until the studio has a deel kind: `deel` makes it a deel (`designGarment`).
 */
export function deelSpecOf(deel: DeelInput, waist: number): GarmentSpec {
  const { bust, hip, length, sleeve } = deel.measurements;
  return { kind: "dress", measurements: { chest: bust, waist, hip, length, sleeve }, style: DEFAULT_SPEC.style, deel };
}
