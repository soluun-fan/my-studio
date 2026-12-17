import type { BeltMaking, BeltType } from "@/types/belt";

/**
 * The belt types (owner, 2026-12-17), as starting values to tune by eye: a leather belt stiff and thick, holding its round; suede
 * a little softer; webbing firm but bending at the sides; a sash of the garment's fabric, soft (tails to tie: not yet); an
 * elastic belt snug, stretched round the waist.
 */
export const BELT_TYPES: Record<BeltType, BeltMaking> = {
  leather: { fabric: "fauxLeather", hex: "#5a3a24", widthCm: 3.5, easeCm: 4, strengthen: 12, thicknessMm: 3 },
  suede: { fabric: "suede", hex: "#9a7454", widthCm: 3, easeCm: 4, strengthen: 8, thicknessMm: 2.5 },
  webbing: { fabric: "denimHeavy", hex: "#3c4048", widthCm: 3.8, easeCm: 4, strengthen: 6, thicknessMm: 2 },
  sash: { fabric: null, widthCm: 5, easeCm: 5, strengthen: 1, thicknessMm: 0.5 },
  elastic: { fabric: "ribKnit", widthCm: 5, easeCm: 2, strengthen: 2, thicknessMm: 1.5, stretched: 0.9 },
};
