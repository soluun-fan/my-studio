import { FABRIC_PRESETS } from "@/lib/cloth/fabricPresets";
import type { FabricTextures } from "@/types/fabric";

/** A piece's textures with the fabric they show: sheen and gloss belong to the weave on screen, as soon as it is drawn. */
export function fabricLookOf(textures: FabricTextures) {
  return { textures, fabric: Object.values(FABRIC_PRESETS).find((preset) => preset.weave === textures.weave) ?? FABRIC_PRESETS.jersey };
}
