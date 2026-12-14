import { tunedFabric } from "@/lib/cloth/tunedFabric";
import type { GarmentFabrics } from "@/types/drape";
import type { FabricId, FabricPreset } from "@/types/fabric";

/** A garment's fabrics from any way they are given: a preset's id, a (tuned) preset, or the garment's fabric with its pieces'. */
export function garmentFabricsOf(fabric: FabricId | FabricPreset | GarmentFabrics): GarmentFabrics {
  return typeof fabric === "object" && "main" in fabric ? fabric : { main: tunedFabric(fabric) };
}
