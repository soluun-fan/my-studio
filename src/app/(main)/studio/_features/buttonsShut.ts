import type { LiveStageAt } from "@/types/live";
import type { LiveClothLink } from "./LiveClothLink";
import { stageStitches } from "./stageStitches";
import { VEST_STAGE_SOUNDS } from "./vestStageSounds";

/**
 * The buttons done up so far in the buttons' step of «Амьдаар оёх», in order, each where it is on the cloth now (the end of its line,
 * world m). Empty in any other step. As `useSewingSound` hears them snap.
 */
export function buttonsShut(link: LiveClothLink, stage: LiveStageAt | undefined): [number, number, number][] {
  const positions = link.frame?.positions, edges = stage ? link.stages?.[stage.index]?.lines : undefined;
  if (!stage || !positions || !edges || link.stages?.length !== VEST_STAGE_SOUNDS.length || VEST_STAGE_SOUNDS[stage.index] !== "buttons") return [];
  return stageStitches(link, stage).flatMap((along, k) => {
    const end = edges[k].at(-1);
    return along >= 1 && end !== undefined ? [[positions[end * 3], positions[end * 3 + 1], positions[end * 3 + 2]] as [number, number, number]] : [];
  });
}
