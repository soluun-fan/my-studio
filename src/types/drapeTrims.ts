import type { Zipper } from "./zipper";

/**
 * Trims that hold the cloth, as a drape request carries them: zippers zipped up (G2, `zipperTacks`). Absent, or nothing zipped:
 * every drape is unchanged. (Buttons, G1, were cut with the goal cleanup, 2026-12-18.)
 */
export type DrapeTrims = { zippers?: Zipper[] };
