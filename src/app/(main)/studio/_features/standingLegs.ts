import type { MannequinSettings } from "@/types/garment3d";

/** Where a hand leg pose starts: both legs standing straight, as the relaxed pose holds them. */
export const STANDING_LEGS: NonNullable<MannequinSettings["legPose"]> = {
  left: { hip: 0, spread: 0, knee: 0 },
  right: { hip: 0, spread: 0, knee: 0 },
};
