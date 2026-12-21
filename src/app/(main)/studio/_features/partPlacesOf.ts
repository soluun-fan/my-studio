import type { AddedPartId, PartEdge } from "@/types/addedPart";
import type { GarmentSpec } from "@/types/pattern";
import { partEdgesOf } from "@/lib/pattern/partEdgesOf";

/** Where a part can be sewn, its own place included: each edge no other part is on, or the front and back for a patch. */
export function partPlacesOf(spec: GarmentSpec, id: AddedPartId): (PartEdge | "front" | "back")[] {
  const parts = spec.addedParts ?? [], part = parts.find((one) => one.id === id);
  if (!part) return [];
  if (part.kind === "patch") return ["front", "back"];
  const taken = new Set(parts.filter((one) => one.id !== id).map(({ on }) => on));
  return partEdgesOf(spec).filter((edge) => !taken.has(edge));
}
