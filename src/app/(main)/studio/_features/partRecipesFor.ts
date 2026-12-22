import { partEdgesOf } from "@/lib/pattern/partEdgesOf";
import type { GarmentSpec } from "@/types/pattern";
import type { PartRecipe } from "@/types/shaping";
import { PART_RECIPES } from "./partRecipes";
import { partsInPlace } from "./partsInPlace";
import { withRecipe } from "./withRecipe";

/**
 * The ready-made parts for this garment: those with an edge it has (one with no edges, drawn pieces only, takes none). `canAdd`: one
 * more would really be sewn on, not left out for want of room or for too much cloth.
 */
export function partRecipesFor(spec: GarmentSpec): { recipe: PartRecipe; canAdd: boolean }[] {
  const edges = partEdgesOf(spec);
  const suited = PART_RECIPES.filter((recipe) => (recipe.kind === "patch" ? edges.length > 0 : recipe.edges.some((edge) => edges.includes(edge))));
  return suited.map((recipe) => {
    const next = withRecipe(spec, recipe, recipe.id), made = next.addedParts?.at(-1);
    return { recipe, canAdd: next !== spec && partsInPlace(next).some(({ id }) => id === made?.id) };
  });
}
