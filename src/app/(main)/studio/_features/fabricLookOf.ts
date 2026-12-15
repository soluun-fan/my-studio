import { FABRIC_PRESETS } from "@/lib/cloth/fabricPresets";
import { fabricLookOfPreset } from "@/lib/cloth/fabricLookOfPreset";
import type { FabricLooks, FabricTextures } from "@/types/fabric";

/**
 * A piece's textures with the fabric they show: sheen and gloss belong to the fabric on screen, as soon as it is drawn, with the
 * look set by hand for that fabric (`looks`) over its preset: render only, the drape never sees it.
 */
export function fabricLookOf(textures: FabricTextures, looks: FabricLooks = {}) {
  // Rib bands are no fabric of the library: they keep the jersey's own look.
  const preset = FABRIC_PRESETS[textures.fabric ?? "jersey"];
  const look = fabricLookOfPreset(preset, textures.fabric ? looks[textures.fabric] : undefined);
  return { textures, fabric: { ...preset, sheen: look.sheen, roughness: look.roughness, bump: preset.bump * look.relief }, textureScale: look.scale };
}
