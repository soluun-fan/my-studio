import type { FabricId, FabricPreset } from "@/types/fabric";

/** Representative preview settings; fabric weight, weave, and finishing vary within each material family. */
export const FABRIC_PRESETS: Record<FabricId, FabricPreset> = {
  jersey: { yarnMm: [0.75, 1.05], contrast: 0.065, texture: "knit", density: 180, stretch: 2e-7, shear: 8e-7, bend: 8e-4, damping: 6, maxStretch: 1.025, roughness: 0.94, sheen: 0.32, sheenRoughness: 0.92, specular: 0.25, bump: 0.00018 },
  poplin: { yarnMm: [0.28, 0.25], contrast: 0.055, texture: "plain", density: 130, stretch: 2e-8, shear: 2e-7, bend: 7e-5, damping: 5, maxStretch: 1.008, roughness: 0.83, sheen: 0.23, sheenRoughness: 0.85, specular: 0.3, bump: 0.00012 },
  linen: { yarnMm: [0.55, 0.6], contrast: 0.13, texture: "plain", density: 190, stretch: 1e-8, shear: 4e-7, bend: 3e-5, damping: 7, maxStretch: 1.006, roughness: 0.98, sheen: 0.18, sheenRoughness: 1, specular: 0.2, bump: 0.00032 },
  denim: { yarnMm: [0.55, 0.42], contrast: 0.16, texture: "twill", density: 380, stretch: 1e-8, shear: 6e-8, bend: 1e-6, damping: 9, maxStretch: 1.005, roughness: 0.92, sheen: 0.2, sheenRoughness: 0.95, specular: 0.22, bump: 0.0004 },
  wool: { yarnMm: [0.7, 0.65], contrast: 0.1, texture: "wool", density: 280, stretch: 1e-7, shear: 4e-7, bend: 9e-5, damping: 9, maxStretch: 1.018, roughness: 1, sheen: 0.65, sheenRoughness: 1, specular: 0.18, bump: 0.0004 },
  silk: { yarnMm: [0.18, 0.16], contrast: 0.035, texture: "plain", density: 65, stretch: 3e-8, shear: 2e-6, bend: 8e-3, damping: 4, maxStretch: 1.012, roughness: 0.46, sheen: 0.65, sheenRoughness: 0.48, specular: 0.55, bump: 0.000045 },
  satin: { yarnMm: [0.22, 0.18], contrast: 0.035, texture: "satin", density: 120, stretch: 4e-8, shear: 1e-6, bend: 3e-3, damping: 4.5, maxStretch: 1.014, roughness: 0.3, sheen: 0.72, sheenRoughness: 0.35, specular: 0.65, bump: 0.000035 },
};
