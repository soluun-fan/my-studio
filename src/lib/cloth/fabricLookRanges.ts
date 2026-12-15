import type { FabricLook } from "@/types/fabric";

/** How far each look setting may go, and the slider step: relief and scale as multiples of the preset, sheen and roughness 0–1. */
export const FABRIC_LOOK_RANGES: Record<keyof FabricLook, { min: number; max: number; step: number }> = {
  relief: { min: 0, max: 3, step: 0.1 },
  sheen: { min: 0, max: 1, step: 0.05 },
  roughness: { min: 0.2, max: 1, step: 0.05 },
  scale: { min: 0.5, max: 3, step: 0.1 },
};
