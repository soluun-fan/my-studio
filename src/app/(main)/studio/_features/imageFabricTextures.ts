import { IMAGE_FABRICS } from "@/lib/cloth/imageFabrics";
import type { FabricDye, FabricId, FabricTextures, FabricWeave } from "@/types/fabric";
import { imageFabricMaps } from "./imageFabricMaps";
import { tintOver } from "./tintOver";

/**
 * A fabric's render set when it is drawn from pictures (D-76), else null: its own maps (the roughness map stands in as the unused
 * height map) with the dye laid over the picture's ground as a tint, so the colour picker still recolours it.
 */
export async function imageFabricTextures(fabric: FabricId | null, weave: FabricWeave, dye: FabricDye): Promise<FabricTextures | null> {
  const pictures = fabric ? IMAGE_FABRICS[fabric] : undefined;
  if (!fabric || !pictures) return null;
  const maps = await imageFabricMaps(pictures);
  return { weave, hex: dye.hex, fabric, color: maps.color, height: maps.roughness, roughness: maps.roughness, normal: maps.normal, anisotropy: maps.anisotropy, tint: tintOver(dye.hex, pictures.groundHex) };
}
