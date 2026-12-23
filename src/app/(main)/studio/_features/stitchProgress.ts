import type { StageSound } from "@/types/sound";

/** Share of a seam's step the thread is pulled through before the machine starts (the thread-pull sound). */
const PULL_SHARE = 0.12;

/**
 * How far along its edges the needle is (0 … 1) when a step is `share` done: a sewn seam starts after the thread is pulled through.
 * The needle drawn on the cloth and the machine heard both follow this, so they start and stop together.
 */
export function stitchProgress(share: number, sound: StageSound | undefined): number {
  const lead = sound === "slow" || sound === "fast" ? PULL_SHARE : 0;
  return Math.min(1, Math.max(0, (share - lead) / (1 - lead)));
}
