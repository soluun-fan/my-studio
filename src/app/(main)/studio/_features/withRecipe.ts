import type { EdgePart, PartEdge } from "@/types/addedPart";
import type { GarmentSpec } from "@/types/pattern";
import type { PartRecipe } from "@/types/shaping";
import { partEdgesOf } from "@/lib/pattern/partEdgesOf";
import { withAddedPart } from "@/lib/pattern/withAddedPart";
import { KEPT_LOOKS } from "@/lib/parts/keptLooks";
import { withOrnament } from "./withOrnament";

const isEdgePart = (part: { kind: string }): part is EdgePart => part.kind === "edge";

/** The last part of the chain sewn on at `edge` (a ruffle's tier, that tier's tier …), or the edge itself while it is free. */
const endOf = (spec: GarmentSpec, edge: PartEdge): EdgePart["on"] => {
  let end: EdgePart["on"] = edge;
  // Parts come after the one they hang from, so one pass walks the chain.
  for (const part of (spec.addedParts ?? []).filter(isEdgePart)) if (part.on === end) end = part.id;
  return end;
};

/**
 * The spec with a ready-made part sewn where it makes sense: on the first of its edges that is still free, else below what
 * already hangs from its best edge, as a further tier. The same spec when the garment cannot take it or is full.
 */
export function withRecipe(spec: GarmentSpec, recipe: PartRecipe, name: string): GarmentSpec {
  if (recipe.kind === "patch") return withAddedPart(spec, { kind: "patch", on: "front", source: "user", name, ...recipe.shape, ...(recipe.look && { look: recipe.look }) });
  if (recipe.kind === "binding" || recipe.kind === "knots") return withOrnament(spec, recipe, name);
  const available = partEdgesOf(spec), edges = recipe.edges.filter((edge) => available.includes(edge));
  if (edges.length === 0) return spec;
  const free = edges.find((edge) => endOf(spec, edge) === edge);
  const look = KEPT_LOOKS.find((kept) => kept === recipe.id);
  return withAddedPart(spec, { kind: "edge", on: free ?? endOf(spec, edges[0]), source: "user", name, ...recipe.shape, ...(look && { look }) });
}
