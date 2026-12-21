"use client";

import type { Dispatch, SetStateAction } from "react";
import type { FabricId } from "@/types/fabric";
import type { ClothPieceId } from "@/types/freePiece";
import type { PieceContact } from "@/types/layers";
import type { PickedSegment } from "@/types/outlineEdits";
import type { DraftedPattern, GarmentSpec } from "@/types/pattern";
import { useBeltCommands } from "./useBeltCommands";
import { useTieCommand } from "./useTieCommand";
import { useZipperCommands } from "./useZipperCommands";

type TrimsStudioInput = {
  spec: GarmentSpec;
  setSpec: Dispatch<SetStateAction<GarmentSpec>>;
  pattern: DraftedPattern;
  picked: { seam: string | null; edge: PickedSegment | null };
  /** A belt's own contact settings and fabric, which live beside the spec. */
  pieces: { setContact: (piece: ClothPieceId, change: PieceContact) => void; setFabric: (piece: ClothPieceId, fabric: FabricId | null) => void; colours: Partial<Record<FabricId, string>>; setColour: (fabric: FabricId, hex: string) => void };
};

/**
 * The ready-made trims' commands: Sewing ▸ Zipper / Zippers closed (G2) and Sewing ▸ Tie, which act on the seam or edge
 * picked, and Sewing ▸ Belt. Topstitches and buttons were cut (goal cleanup, 2026-12-18).
 */
export function useTrimsStudio({ spec, setSpec, pattern, picked, pieces }: TrimsStudioInput) {
  useZipperCommands(spec, setSpec, picked.seam);
  useTieCommand(spec, pattern, setSpec, picked.edge, pieces.setContact);
  useBeltCommands(spec, pattern, setSpec, pieces.setContact, pieces.setFabric, { all: pieces.colours, set: pieces.setColour });
}
