import type { DrapeRequest } from "@/types/drape";
import type { MannequinRequest } from "@/types/mannequin";
import { wearerOf } from "./wearerOf";

/**
 * The one body an outfit is worn on (plan D12): a whole body if any garment needs legs (trousers), measured as the outer garment's
 * wearer, as far down as the longest garment reaches, so every garment of it is draped on the same mannequin.
 */
export function outfitWearer({ spec, mannequin, outfit = [] }: DrapeRequest): MannequinRequest {
  const specs = [...outfit.map((garment) => garment.spec), spec];
  const settings = specs.reduce((settled, each) => wearerOf(each, settled).mannequin, mannequin);
  const own = wearerOf(spec, settings);
  const length = Math.max(...specs.map((each) => wearerOf(each, settings).measurements.length));
  // A hood on any of them needs the head (D-58).
  const hood = specs.some((each) => wearerOf(each, settings).hasHood) ? { hasHood: true as const } : {};
  return { ...own, measurements: { ...own.measurements, length }, ...hood };
}
