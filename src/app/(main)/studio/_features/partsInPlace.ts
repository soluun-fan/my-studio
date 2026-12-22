import { draftPattern } from "@/lib/pattern/draftPattern";
import type { AddedPart } from "@/types/addedPart";
import type { GarmentSpec } from "@/types/pattern";

/**
 * The parts the pattern really has, in order. Others wait in the spec, off the garment: kept from a neckline, sleeve or hem it no
 * longer has, with no room left, or past the cloth all parts together may use (`partShapes`).
 */
export function partsInPlace(spec: GarmentSpec): AddedPart[] {
  if (!spec.addedParts?.length) return [];
  const drafted = new Set<string>(draftPattern(spec).pieces.map(({ id }) => id));
  return spec.addedParts.filter(({ id }) => drafted.has(id));
}
