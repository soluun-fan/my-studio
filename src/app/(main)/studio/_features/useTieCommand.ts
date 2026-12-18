"use client";

import type { Dispatch, SetStateAction } from "react";
import { useDictionary } from "@/lib/i18n/useDictionary";
import { isEdgeSewn } from "@/lib/trims/isEdgeSewn";
import { withTie } from "@/lib/trims/withTie";
import type { PickedSegment } from "@/types/outlineEdits";
import type { DraftedPattern, GarmentSpec } from "@/types/pattern";
import { useRegisterCommands } from "./useRegisterCommands";
import { useSeamList } from "./useSeamList";

/** Room (cm) between the pattern and a new tie drawn beside it on the sheet. */
const GAP_CM = 5;

/**
 * Sewing ▸ Tie (ready-made trims): a tie sewn by its top to the middle of the edge picked in 2D, hanging from there; named
 * as the command, numbered. Greyed without a picked edge, and on an edge sewn already (the drape would leave the tie off: it
 * would fall free). The drafted seams are asked for only while an edge is picked. One undo step.
 */
export function useTieCommand(spec: GarmentSpec, pattern: DraftedPattern, setSpec: Dispatch<SetStateAction<GarmentSpec>>, edge: PickedSegment | null) {
  const label = useDictionary().menus.commands["sew.tie"];
  const at = { x: pattern.width + GAP_CM, y: 0 };
  const draftIds = useSeamList(edge ? spec : null).groups?.flatMap(({ ids }) => ids) ?? [];
  const canTie = edge !== null && !isEdgeSewn(spec, pattern, edge, draftIds) && withTie(spec, pattern, edge, at, label) !== undefined;
  const name = `${label} ${(spec.freePieces?.length ?? 0) + 1}`;
  useRegisterCommands({ "sew.tie": { run: () => edge && setSpec((prev) => withTie(prev, pattern, edge, at, name) ?? prev), isEnabled: canTie } });
}
