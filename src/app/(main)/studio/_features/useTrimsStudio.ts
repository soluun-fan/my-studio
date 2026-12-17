"use client";

import type { Dispatch, SetStateAction } from "react";
import { garmentKind } from "@/lib/pattern/garmentKind";
import type { PickedSegment } from "@/types/outlineEdits";
import type { DraftedPattern, GarmentSpec } from "@/types/pattern";
import { useButtonStudio } from "./useButtonStudio";
import { useTieCommand } from "./useTieCommand";
import { useTopstitchStudio } from "./useTopstitchStudio";
import { useZipperCommands } from "./useZipperCommands";

type TrimsStudioInput = {
  spec: GarmentSpec;
  setSpec: Dispatch<SetStateAction<GarmentSpec>>;
  pattern: DraftedPattern;
  shouldRestore: boolean;
  picked: { seam: string | null; edge: PickedSegment | null };
};

/** Everything the studio hands to `StudioContexts` from its trims: the topstitches (G3) and the buttons (G1). */
export type TrimsStudio = ReturnType<typeof useTrimsStudio>;

/**
 * The ready-made trims of the studio in one place: topstitches (G3) and buttons (G1) with their 2D tools, and the
 * Sewing ▸ Zipper / Zippers closed (G2) and Sewing ▸ Tie commands, which act on the seam or edge picked.
 */
export function useTrimsStudio({ spec, setSpec, pattern, shouldRestore, picked }: TrimsStudioInput) {
  const kind = garmentKind(spec);
  const topstitch = useTopstitchStudio(kind, shouldRestore, pattern, spec.freePieces);
  const buttons = useButtonStudio(kind, shouldRestore, pattern, spec.freePieces);
  useZipperCommands(spec, setSpec, picked.seam);
  useTieCommand(spec, pattern, setSpec, picked.edge);
  return { topstitch, buttons };
}
