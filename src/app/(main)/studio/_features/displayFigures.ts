import { DEFAULT_SPEC } from "@/lib/constants";
import type { AvatarDetail, AvatarGirths, MannequinGender } from "@/types/garment3d";

type DisplayFigure = { girths: AvatarGirths; height?: number; muscle?: number; details?: Partial<Record<AvatarDetail, number>> };

const { chest, waist, hip } = DEFAULT_SPEC.measurements;

/**
 * The figure a new avatar starts as (cm), before anyone gives their own measurements. A woman is a shop-window display mannequin:
 * tall, long-legged and slender (about a UK 8), the way garments are shown in a store. A man is, for now, the first garment's size.
 */
export const DISPLAY_FIGURES: Record<MannequinGender, DisplayFigure> = {
  female: { girths: { bust: 84, waist: 62, hip: 89 }, height: 177, muscle: 0.5, details: { inseam: 84, thigh: 50, upperArm: 25, neck: 31 } },
  male: { girths: { bust: chest, waist, hip } },
};
