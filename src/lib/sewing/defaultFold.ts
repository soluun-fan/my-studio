import type { SeamFold } from "@/types/garment";

/** The fold a seam or line gets when first set to fold (D4): a right angle towards the face, at half of CLO's 0–20 strength. */
export const DEFAULT_FOLD: SeamFold = { angle: Math.PI / 2, strength: 10 };
