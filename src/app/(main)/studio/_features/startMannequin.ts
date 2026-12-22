import type { MannequinSettings } from "@/types/garment3d";
import { DISPLAY_FIGURES } from "./displayFigures";

/** The avatar of a first visit (nothing saved in the browser): the standing woman display mannequin. The warm-up drapes on it too. */
export const START_MANNEQUIN: MannequinSettings = { kind: "body", gender: "female", display: "full", pose: "relaxed", ...DISPLAY_FIGURES.female };
