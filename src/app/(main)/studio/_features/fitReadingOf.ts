import type { ClothFit } from "@/types/drape";
import type { FitReading } from "@/types/garment3d";

/** Every fit map's value at one point of the cloth. */
export function fitReadingOf(fit: ClothFit, at: number): FitReading {
  return { stretch: fit.stretch[at], limit: fit.limit[at], pressure: fit.pressure[at], strain: fit.strain[at], stress: fit.stress[at] };
}
