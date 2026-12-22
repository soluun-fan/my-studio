import type { AddedPartId } from "@/types/addedPart";
import type { GarmentSpec } from "@/types/pattern";
import type { PartRecipe } from "@/types/shaping";
import { KEPT_LOOKS } from "@/lib/parts/keptLooks";

/** The spec with one part made into another ready-made one: it stays where it is sewn and keeps its place, its shape, name and kept look (D-67) change. */
export function withPartSwapped(spec: GarmentSpec, id: AddedPartId, recipe: PartRecipe, name: string): GarmentSpec {
  const look = KEPT_LOOKS.find((kept) => kept === recipe.id);
  return { ...spec, addedParts: spec.addedParts?.map((part) => {
    if (part.id === id && part.kind === "patch" && recipe.kind === "patch") {
      // A patch keeps its place and size; only what it is changes (D-71).
      const swapped = { ...part, name, look: recipe.look };
      if (!recipe.look) delete swapped.look;
      return swapped;
    }
    if (part.id !== id || part.kind !== "edge" || recipe.kind !== "edge") return part;
    const swapped = { ...part, ...recipe.shape, name, look };
    if (!look) delete swapped.look;
    return swapped;
  }) };
}
