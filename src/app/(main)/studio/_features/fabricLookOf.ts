import { FABRIC_PRESETS } from "@/lib/cloth/fabricPresets";
import { fabricLookOfPreset } from "@/lib/cloth/fabricLookOfPreset";
import type { FabricId, FabricLooks, FabricTextures } from "@/types/fabric";

/**
 * A piece's textures with the fabric they show: sheen and gloss belong to the weave on screen, as soon as it is drawn, with the
 * look set by hand for that fabric (`looks`) over its preset: render only, the drape never sees it.
 */
export function fabricLookOf(textures: FabricTextures, looks: FabricLooks = {}) {
  const found = (Object.entries(FABRIC_PRESETS) as [FabricId, (typeof FABRIC_PRESETS)[FabricId]][]).find(([, candidate]) => candidate.weave === textures.weave);
  // Rib bands are no fabric of the library: they keep the jersey's own look.
  const preset = found?.[1] ?? FABRIC_PRESETS.jersey;
  const look = fabricLookOfPreset(preset, found ? looks[found[0]] : undefined);
  return { textures, fabric: { ...preset, sheen: look.sheen, roughness: look.roughness, bump: preset.bump * look.relief }, textureScale: look.scale };
}
