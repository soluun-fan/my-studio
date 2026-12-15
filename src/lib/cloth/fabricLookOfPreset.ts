import type { FabricLook, FabricPreset } from "@/types/fabric";

/** A fabric's look settings as the Property Editor shows them: its preset's, with what was changed by hand over them. */
export function fabricLookOfPreset(preset: FabricPreset, changed: Partial<FabricLook> | undefined): FabricLook {
  return { relief: 1, sheen: preset.sheen, roughness: preset.roughness, scale: 1, ...changed };
}
