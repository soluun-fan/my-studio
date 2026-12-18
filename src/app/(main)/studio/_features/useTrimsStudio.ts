"use client";

import type { Dispatch, SetStateAction } from "react";
import { garmentKind } from "@/lib/pattern/garmentKind";
import type { FabricId } from "@/types/fabric";
import type { ClothPieceId } from "@/types/freePiece";
import type { PieceContact } from "@/types/layers";
import type { PickedSegment } from "@/types/outlineEdits";
import type { DraftedPattern, GarmentSpec } from "@/types/pattern";
import { useBeltCommands } from "./useBeltCommands";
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
  /** A belt's own contact settings and fabric, which live beside the spec. */
  pieces: { setContact: (piece: ClothPieceId, change: PieceContact) => void; setFabric: (piece: ClothPieceId, fabric: FabricId | null) => void; colours: Partial<Record<FabricId, string>>; setColour: (fabric: FabricId, hex: string) => void };
};

/** Everything the studio hands to `StudioContexts` from its trims: the topstitches (G3) and the buttons (G1). */
export type TrimsStudio = ReturnType<typeof useTrimsStudio>;

/**
 * The ready-made trims of the studio in one place: topstitches (G3) and buttons (G1) with their 2D tools, and the
 * Sewing ▸ Zipper / Zippers closed (G2) and Sewing ▸ Tie commands, which act on the seam or edge picked, and Sewing ▸ Belt.
 */
export function useTrimsStudio({ spec, setSpec, pattern, shouldRestore, picked, pieces }: TrimsStudioInput) {
  const kind = garmentKind(spec);
  const topstitch = useTopstitchStudio(kind, shouldRestore, pattern, spec.freePieces);
  const buttons = useButtonStudio(kind, shouldRestore, pattern, spec.freePieces);
  useZipperCommands(spec, setSpec, picked.seam);
  useTieCommand(spec, pattern, setSpec, picked.edge, pieces.setContact);
  useBeltCommands(spec, pattern, setSpec, pieces.setContact, pieces.setFabric, { all: pieces.colours, set: pieces.setColour });
  return { topstitch, buttons };
}
