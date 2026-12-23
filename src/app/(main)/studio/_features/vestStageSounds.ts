import type { StageSound } from "@/types/sound";

/**
 * What each of the хантааз's seven steps sounds like (owner, 2026-12-23): laying out rustles, the shoulders and side seams are sewn
 * slowly, the facings, armholes and hem fast, and the last step does up the buttons. In the order of `vestSewingStages`.
 */
export const VEST_STAGE_SOUNDS: readonly StageSound[] = ["rustle", "slow", "fast", "fast", "slow", "fast", "buttons"];
