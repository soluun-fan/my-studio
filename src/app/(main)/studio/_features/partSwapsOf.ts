import type { AddedPartId, EdgePart } from "@/types/addedPart";
import type { GarmentSpec } from "@/types/pattern";
import type { PartRecipe } from "@/types/shaping";
import { PART_RECIPES } from "./partRecipes";

/** The other ready-made parts that can take this one's place, on the edge it is on (a tier counts as on the edge its chain starts from), or where a patch lies. */
export function partSwapsOf(spec: GarmentSpec, id: AddedPartId): PartRecipe[] {
  const parts = spec.addedParts ?? [], part = parts.find((one) => one.id === id);
  // A patch becomes another patch look where it lies (D-73: a bow, a ribbon tie, an appliqué, a plain patch).
  if (part?.kind === "patch") return PART_RECIPES.filter((recipe) => recipe.kind === "patch" && recipe.look !== part.look);
  if (part?.kind !== "edge") return [];
  let edge: EdgePart["on"] = part.on;
  for (const one of parts.toReversed()) if (one.id === edge && one.kind === "edge") edge = one.on;
  const { depth, gather, flare, look } = part;
  // A kept look (D-67) is told by its name, not its numbers: a frill made fuller is still the frill.
  const isSame = (recipe: PartRecipe & { kind: "edge" }) => (look ? recipe.id === look : recipe.shape.depth === depth && recipe.shape.gather === gather && recipe.shape.flare === flare);
  return PART_RECIPES.filter((recipe) => recipe.kind === "edge" && recipe.edges.some((one) => one === edge) && !isSame(recipe));
}
