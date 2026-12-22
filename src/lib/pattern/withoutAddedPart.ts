import type { AddedPartId } from "@/types/addedPart";
import type { GarmentSpec } from "@/types/pattern";

/** The spec without a generated part and the parts hanging from it (a tier's lower tiers); no `addedParts` once none is left. */
export function withoutAddedPart(spec: GarmentSpec, id: AddedPartId): GarmentSpec {
  const gone = new Set<string>([id]);
  // A part always comes after the one it hangs from (`addedPartsSchema`), so one pass finds the whole chain.
  const left = (spec.addedParts ?? []).filter((part) => {
    if (gone.has(part.id) || gone.has(part.on)) gone.add(part.id);
    return !gone.has(part.id);
  });
  if (left.length) return { ...spec, addedParts: left };
  const plain = { ...spec };
  delete plain.addedParts;
  return plain;
}
