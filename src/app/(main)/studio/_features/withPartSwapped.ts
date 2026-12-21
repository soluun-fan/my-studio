import type { AddedPartId } from "@/types/addedPart";
import type { GarmentSpec } from "@/types/pattern";
import type { PartRecipe } from "@/types/shaping";

/** The spec with one part made into another ready-made one: it stays where it is sewn and keeps its place, its shape and name change. */
export function withPartSwapped(spec: GarmentSpec, id: AddedPartId, recipe: PartRecipe, name: string): GarmentSpec {
  return { ...spec, addedParts: spec.addedParts?.map((part) => (part.id === id && part.kind === "edge" && recipe.kind === "edge" ? { ...part, ...recipe.shape, name } : part)) };
}
