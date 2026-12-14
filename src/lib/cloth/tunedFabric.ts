import type { FabricId, FabricPreset, FabricTuning } from "@/types/fabric";
import { FABRIC_PRESETS } from "./fabricPresets";

/** The fabric the solver uses: a preset (by id, or already tuned) with its own physical properties, if any, put over it. */
export function tunedFabric(fabric: FabricId | FabricPreset, tuning?: FabricTuning): FabricPreset {
  const preset = typeof fabric === "string" ? FABRIC_PRESETS[fabric] : fabric;
  return tuning ? { ...preset, ...tuning } : preset;
}
