import type { AddedPartId } from "@/types/addedPart";

/** Whether a piece of cloth is a generated part (`part-<n>`, `GarmentSpec.addedParts`): its piece id is the part's own id. */
export function isAddedPartId(id: string): id is AddedPartId {
  return /^part-[1-9]\d{0,2}$/.test(id);
}
