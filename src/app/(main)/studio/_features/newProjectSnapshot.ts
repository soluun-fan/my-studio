import { DEFAULT_SPEC } from "@/lib/constants";
import type { MannequinSettings } from "@/types/garment3d";
import type { StudioSnapshot } from "./editPartOf";
import type { Colourway } from "./savedDesignSchema";

const NOTHING_PICKED: Colourway = { fabricHex: null, print: "plain", printHex: null };

/**
 * A new project (CLO's File ▸ New): the first garment as drafted, in jersey with nothing picked by hand. The avatar stays: it is
 * the user's figure, not part of a design.
 */
export function newProjectSnapshot(mannequin: MannequinSettings): StudioSnapshot {
  return {
    spec: DEFAULT_SPEC,
    picked: { ...NOTHING_PICKED, colourways: [NOTHING_PICKED], colourway: 0 },
    material: "jersey", colours: {}, looks: {}, mannequin,
  };
}
