"use client";

import { seamSourceId } from "@/lib/sewing/seamSourceId";
import { toggledTurned } from "@/lib/sewing/toggledTurned";
import type { GarmentSpec } from "@/types/pattern";
import type { Seam } from "@/types/sewing";
import { useRegisterCommands } from "./useRegisterCommands";

/**
 * Sewing › Turned seam (`'`, D4): the picked seam sewn by hand (or its copy on a linked mirror, which edits the source) switches
 * between Turned and its fold. One undo step; off while no such seam is picked.
 */
export function useTurnedSeamCommand(spec: GarmentSpec, picked: string | null, setType: (id: string, change: Pick<Seam, "kind" | "fold">) => void) {
  const id = picked && seamSourceId(picked);
  const seam = id ? spec.seams?.added.find((each) => each.id === id) : undefined;
  useRegisterCommands({
    "sew.turned": { run: () => { if (seam) setType(seam.id, toggledTurned(seam)); }, isEnabled: seam !== undefined, isChecked: seam !== undefined && !seam.kind },
  });
}
