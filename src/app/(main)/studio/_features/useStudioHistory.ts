"use client";

import type { PieceFabrics } from "@/types/drape";
import type { FabricId, FabricLooks, FabricTuning } from "@/types/fabric";
import type { MannequinSettings } from "@/types/garment3d";
import type { GarmentSpec } from "@/types/pattern";
import { editPartOf, type StudioSnapshot } from "./editPartOf";
import type { PickedDye } from "./savedDesignSchema";
import { useEditHistory } from "./useEditHistory";
import { useUndoShortcuts } from "./useUndoShortcuts";

/** Each part of the studio's state with the setter that puts a saved value back. */
type StudioParts = {
  spec: GarmentSpec; setSpec: (spec: GarmentSpec) => void;
  picked: PickedDye; setPicked: (picked: PickedDye) => void;
  material: FabricId; tuning?: FabricTuning; restoreFabric: (material: FabricId, tuning: FabricTuning | undefined) => void;
  pieceFabrics?: PieceFabrics; colours: Partial<Record<FabricId, string>>;
  restorePieces: (saved: { pieceFabrics: PieceFabrics; colours: Partial<Record<FabricId, string>> }) => void;
  looks: FabricLooks; restoreLooks: (looks: FabricLooks) => void;
  mannequin: MannequinSettings; restoreMannequin: (mannequin: MannequinSettings) => void;
};

/**
 * One undo history over every edit in the studio: the garment (style, size, moved points), its fabric with the physical
 * properties and look set by hand, fabric per piece, colours, and the avatar with its pose. Ctrl/Cmd+Z and Shift+Z or Ctrl+Y.
 */
export function useStudioHistory(parts: StudioParts) {
  const snapshot: StudioSnapshot = {
    spec: parts.spec, picked: parts.picked, material: parts.material, tuning: parts.tuning, pieceFabrics: parts.pieceFabrics,
    colours: parts.colours, looks: parts.looks, mannequin: parts.mannequin,
  };
  const restore = (saved: StudioSnapshot) => {
    parts.setSpec(saved.spec);
    parts.setPicked(saved.picked);
    parts.restoreFabric(saved.material, saved.tuning);
    parts.restorePieces({ pieceFabrics: saved.pieceFabrics ?? {}, colours: saved.colours });
    parts.restoreLooks(saved.looks);
    parts.restoreMannequin(saved.mannequin);
  };
  const history = useEditHistory(snapshot, restore, editPartOf);
  useUndoShortcuts(history.undo, history.redo);
  return { ...history, snapshot };
}
