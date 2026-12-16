import type { SavedButtons } from "./buttons";

/**
 * Trims that hold the cloth (plan G1 / G2), as a drape request carries them: buttons buttoned through their holes (only those hold;
 * `trimTacks`). Absent, or nothing buttoned: every drape is unchanged. G2's zippers join here.
 */
export type DrapeTrims = { buttons?: SavedButtons };
