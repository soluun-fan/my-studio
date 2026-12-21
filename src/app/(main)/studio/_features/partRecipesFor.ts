import { partEdgesOf } from "@/lib/pattern/partEdgesOf";
import type { GarmentSpec } from "@/types/pattern";
import type { PartRecipe } from "@/types/shaping";
import { PART_RECIPES } from "./partRecipes";

/** The ready-made parts this garment can take: those with an edge it has. A garment with no edges (drawn pieces only) takes none. */
export function partRecipesFor(spec: GarmentSpec): PartRecipe[] {
  const edges = partEdgesOf(spec);
  return PART_RECIPES.filter((recipe) => (recipe.kind === "patch" ? edges.length > 0 : recipe.edges.some((edge) => edges.includes(edge))));
}
