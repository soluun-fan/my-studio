import type { ViewMode } from "@/types/garment3d";
import type { StudioStep } from "./studioSteps";

/** The view a step opens on (D-103): the pattern and print steps show the paper pattern, the others the garment in 3D. */
export function stepViewOf(step: StudioStep): ViewMode {
  return step === "pattern" || step === "print" ? "pattern" : "3d";
}
