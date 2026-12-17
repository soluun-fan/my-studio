import type { SavedButtons } from "./buttons";
import type { Zipper } from "./zipper";

/**
 * Trims that hold the cloth (plan G1 / G2), as a drape request carries them: buttons buttoned through their holes (only those hold;
 * `trimTacks`) and zippers zipped up (G2, `zipperTacks`). Absent, or nothing buttoned or zipped: every drape is unchanged.
 */
export type DrapeTrims = { buttons?: SavedButtons; zippers?: Zipper[] };
