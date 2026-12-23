import type { LiveStageAt } from "@/types/live";
import { buttonsSewn } from "./buttonsSewn";
import type { LiveClothLink } from "./LiveClothLink";
import { stitchProgress } from "./stitchProgress";
import { VEST_STAGE_SOUNDS } from "./vestStageSounds";

/**
 * How far along each edge of the step being sewn the needle is (0 … 1, one per edge). A seam's edges are sewn side by side after the
 * thread is pulled (`stitchProgress`); the buttons one after another (`buttonsSewn`). The sound of «Амьдаар оёх» reads the same.
 */
export function stageStitches(link: LiveClothLink, stage: LiveStageAt): number[] {
  const edges = link.stages?.[stage.index]?.lines ?? [];
  const sound = link.stages?.length === VEST_STAGE_SOUNDS.length ? VEST_STAGE_SOUNDS[stage.index] : undefined;
  const progress = stitchProgress(stage.share, sound);
  if (sound !== "buttons") return edges.map(() => progress);
  const sewn = buttonsSewn(progress, edges.length);
  return edges.map((_, k) => Math.min(1, Math.max(0, sewn - k)));
}
