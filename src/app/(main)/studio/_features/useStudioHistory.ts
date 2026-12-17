"use client";

import type { PieceFabrics } from "@/types/drape";
import type { PieceContacts } from "@/types/layers";
import type { FabricId, FabricLooks, FabricTuning } from "@/types/fabric";
import type { MannequinSettings } from "@/types/garment3d";
import type { GarmentSpec } from "@/types/pattern";
import type { OutfitGarment } from "@/types/outfit";
import type { PieceFlags } from "@/types/pieceFlags";
import type { SavedTopstitches } from "@/types/trims";
import type { SavedButtons } from "@/types/buttons";
import { editPartOf, type StudioSnapshot } from "./editPartOf";
import type { SavedPieceLayout } from "./pieceLayoutSchema";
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
  pieceContacts?: PieceContacts; restoreContacts: (contacts: PieceContacts | undefined) => void;
  looks: FabricLooks; restoreLooks: (looks: FabricLooks) => void;
  mannequin: MannequinSettings; restoreMannequin: (mannequin: MannequinSettings) => void;
  layout: SavedPieceLayout | null; restoreLayout: (layout: SavedPieceLayout | null) => void;
  /** Garments worn under the edited one (D12; optional until the Object Browser shows them). */
  outfit?: OutfitGarment[]; restoreOutfit?: (outfit: OutfitGarment[] | undefined) => void;
  pieceFlags?: PieceFlags; restoreFlags?: (flags: PieceFlags | undefined) => void;
  /** Topstitches (G3); a garment with none keeps them out of the snapshot. */
  topstitches?: SavedTopstitches | null; restoreTopstitches?: (saved: SavedTopstitches | null) => void;
  /** Buttons and buttonholes (G1); a garment with none keeps them out. */ buttons?: SavedButtons | null; restoreButtons?: (saved: SavedButtons | null) => void;
};

/**
 * One undo history over every edit in the studio: the garment (style, size, moved points), its fabric with the physical
 * properties and look set by hand, pieces moved on the 2D sheet, fabric per piece, layers, colours, and the avatar with its pose. Ctrl/Cmd+Z and Shift+Z or Ctrl+Y.
 */
export function useStudioHistory(parts: StudioParts) {
  const snapshot: StudioSnapshot = {
    spec: parts.spec, picked: parts.picked, material: parts.material, tuning: parts.tuning, pieceFabrics: parts.pieceFabrics, pieceContacts: parts.pieceContacts,
    colours: parts.colours, looks: parts.looks, mannequin: parts.mannequin, layout: parts.layout,
    ...(parts.outfit && parts.outfit.length > 0 ? { outfit: parts.outfit } : {}),
    ...(parts.pieceFlags && Object.keys(parts.pieceFlags).length > 0 ? { pieceFlags: parts.pieceFlags } : {}),
    ...(parts.topstitches?.stitches.length ? { topstitches: parts.topstitches } : {}),
    ...((parts.buttons?.buttons.length || parts.buttons?.holes.length) && parts.buttons ? { buttons: parts.buttons } : {}),
  };
  const restore = (saved: StudioSnapshot) => {
    parts.setSpec(saved.spec);
    parts.setPicked(saved.picked);
    parts.restoreFabric(saved.material, saved.tuning);
    parts.restorePieces({ pieceFabrics: saved.pieceFabrics ?? {}, colours: saved.colours });
    parts.restoreContacts(saved.pieceContacts);
    parts.restoreLooks(saved.looks);
    parts.restoreMannequin(saved.mannequin);
    parts.restoreLayout(saved.layout ?? null);
    parts.restoreOutfit?.(saved.outfit);
    parts.restoreFlags?.(saved.pieceFlags);
    parts.restoreTopstitches?.(saved.topstitches ?? null);
    parts.restoreButtons?.(saved.buttons ?? null);
  };
  const history = useEditHistory(snapshot, restore, editPartOf);
  useUndoShortcuts(history.undo, history.redo);
  return { ...history, snapshot };
}
