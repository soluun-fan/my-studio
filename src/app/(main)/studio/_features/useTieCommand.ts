"use client";

import type { Dispatch, SetStateAction } from "react";
import { useDictionary } from "@/lib/i18n/useDictionary";
import { withTie } from "@/lib/trims/withTie";
import type { PickedSegment } from "@/types/outlineEdits";
import type { DraftedPattern, GarmentSpec } from "@/types/pattern";
import { useRegisterCommands } from "./useRegisterCommands";

/** Room (cm) between the pattern and a new tie drawn beside it on the sheet. */
const GAP_CM = 5;

/**
 * Sewing ▸ Tie (ready-made trims): a tie sewn by its top to the middle of the edge picked in 2D, hanging from there; named
 * as the command, numbered. Greyed without a picked edge. One undo step.
 */
export function useTieCommand(spec: GarmentSpec, pattern: DraftedPattern, setSpec: Dispatch<SetStateAction<GarmentSpec>>, edge: PickedSegment | null) {
  const label = useDictionary().menus.commands["sew.tie"];
  const at = { x: pattern.width + GAP_CM, y: 0 };
  const canTie = edge !== null && withTie(spec, pattern, edge, at, label) !== undefined;
  const name = `${label} ${(spec.freePieces?.length ?? 0) + 1}`;
  useRegisterCommands({ "sew.tie": { run: () => edge && setSpec((prev) => withTie(prev, pattern, edge, at, name) ?? prev), isEnabled: canTie } });
}
