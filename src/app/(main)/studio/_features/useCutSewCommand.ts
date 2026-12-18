"use client";

import type { InternalLineStudio } from "./useInternalLineStudio";
import { useRegisterCommands } from "./useRegisterCommands";

/**
 * 2D Pattern › Cut and sew (B9, CLO's): the picked cut line splits its drawn piece and the two halves are sewn back together along
 * it, as the panel's Cut & Sew does (one undo step; a refusal shows in the panel). Off while no line is picked that can cut.
 */
export function useCutSewCommand(studio: InternalLineStudio) {
  const { picked, cutBlock, cut } = studio;
  const canCut = picked !== null && cutBlock(picked) === null;
  useRegisterCommands({
    "pattern.cutSew": { run: () => { if (picked && canCut) cut(picked.id, "cutAndSew"); }, isEnabled: canCut },
  });
}
