import { stableJson } from "@/lib/format/stableJson";
import type { AddedPartId } from "@/types/addedPart";
import type { GarmentSpec } from "@/types/pattern";

/**
 * The generated parts of the garment on screen (`shown`) that no longer look as designed (`now`): taken off, reshaped, or hanging
 * from an edge that moved. Their old cloth leaves the screen at once, so the preview (or nothing) stands alone in its place.
 */
export function stalePartIds(now: GarmentSpec, shown: GarmentSpec): AddedPartId[] {
  const moved = new Set<string>();
  if (now.measurements.length !== shown.measurements.length) moved.add("hem");
  if (now.measurements.sleeve !== shown.measurements.sleeve) moved.add("sleeveHem");
  return (shown.addedParts ?? []).flatMap((part) => {
    const same = now.addedParts?.find(({ id }) => id === part.id);
    if (!moved.has(part.on) && same && stableJson(same) === stableJson(part)) return [];
    moved.add(part.id);
    return [part.id];
  });
}
