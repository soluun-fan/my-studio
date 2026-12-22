import { trimEdgesOf } from "@/lib/ornaments/trimEdgesOf";
import { withAddedPart } from "@/lib/pattern/withAddedPart";
import type { GarmentSpec } from "@/types/pattern";
import type { PartRecipe } from "@/types/shaping";

/**
 * The spec with a ready-made binding round the first edge it suits that has none yet, or a row of knot buttons down an opening
 * without (D-73); the same spec when there is no such edge left.
 */
export function withOrnament(spec: GarmentSpec, recipe: PartRecipe & { kind: "binding" | "knots" }, name: string): GarmentSpec {
  const trims = trimEdgesOf(spec), parts = spec.addedParts ?? [];
  if (recipe.kind === "knots") {
    if (!trims.includes("opening") || parts.some(({ kind }) => kind === "knots")) return spec;
    return withAddedPart(spec, { kind: "knots", on: "opening", source: "user", name, ...recipe.shape });
  }
  const free = recipe.edges.find((edge) => trims.includes(edge) && !parts.some((part) => part.kind === "binding" && part.on === edge));
  return free ? withAddedPart(spec, { kind: "binding", on: free, source: "user", name, ...recipe.shape }) : spec;
}
