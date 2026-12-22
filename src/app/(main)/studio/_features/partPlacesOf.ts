import type { AddedPartId, PartPlace } from "@/types/addedPart";
import type { GarmentSpec } from "@/types/pattern";
import { partEdgesOf } from "@/lib/pattern/partEdgesOf";
import { trimEdgesOf } from "@/lib/ornaments/trimEdgesOf";

/** Where a part can be sewn, its own place included: each edge no other part of its kind is on, or the front and back for a patch. */
export function partPlacesOf(spec: GarmentSpec, id: AddedPartId): PartPlace[] {
  const parts = spec.addedParts ?? [], part = parts.find((one) => one.id === id);
  if (!part) return [];
  if (part.kind === "patch") return ["front", "back"];
  if (part.kind === "knots") return ["opening"];
  const taken = new Set(parts.filter((one) => one.id !== id && one.kind === part.kind).map(({ on }) => on));
  return (part.kind === "binding" ? trimEdgesOf(spec) : partEdgesOf(spec)).filter((edge) => !taken.has(edge));
}
