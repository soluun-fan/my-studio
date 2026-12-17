import type { StudioCommand, StudioCommandId } from "@/types/studioCommands";
import type { SimulationQuality } from "@/types/quality";

const QUALITIES: SimulationQuality[] = ["fast", "normal", "fitting"];

/** 3D Garment ▸ Simulation quality (plan D1): one entry per quality, the one in use ticked; choosing one sets it for every drape. */
export function qualityCommands(quality: SimulationQuality, setQuality: (quality: SimulationQuality) => void): Partial<Record<StudioCommandId, StudioCommand>> {
  return Object.fromEntries(QUALITIES.map((each) => [`quality.${each}`, { run: () => setQuality(each), isEnabled: true, isChecked: each === quality }]));
}
