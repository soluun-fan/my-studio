"use client";

import { useEffect, useRef } from "react";
import { SAVED_DESIGN } from "@/lib/constants";
import type { PieceFabrics } from "@/types/drape";
import type { PieceContacts } from "@/types/layers";
import type { FabricId, FabricLooks, FabricTuning } from "@/types/fabric";
import { readSavedFabrics } from "./readSavedFabrics";
import type { SavedFabrics } from "./savedFabricsSchema";
import { writeSavedFabrics } from "./writeSavedFabrics";

type FabricsAutosaveOptions = {
  material: FabricId;
  tuning: FabricTuning | undefined;
  pieceFabrics: PieceFabrics | undefined;
  pieceContacts: PieceContacts | undefined;
  colours: Partial<Record<FabricId, string>>;
  looks: FabricLooks;
  /** False when the page opened with a preset or a linked garment (?model=…, ?fit=…): its fabric wins over the saved one. */
  shouldRestore: boolean;
  onRestore: (fabrics: SavedFabrics) => void;
};

/**
 * Keeps the fabric choices in this browser as `useDesignAutosave` keeps the design: restored once after the page loads, then
 * saved after a short pause on every change. The restore runs first, so the defaults are never written over a saved choice.
 */
export function useFabricsAutosave({ material, tuning, pieceFabrics, pieceContacts, colours, looks, shouldRestore, onRestore }: FabricsAutosaveOptions) {
  const hasRestored = useRef(false);

  useEffect(() => {
    if (hasRestored.current) return;
    hasRestored.current = true;
    const saved = shouldRestore ? readSavedFabrics() : null;
    if (saved) onRestore(saved);
  }, [shouldRestore, onRestore]);

  useEffect(() => {
    const timer = window.setTimeout(() => writeSavedFabrics({ material, tuning, pieceFabrics: pieceFabrics ?? {}, pieceContacts, colours, looks }), SAVED_DESIGN.delayMs);
    return () => window.clearTimeout(timer);
  }, [material, tuning, pieceFabrics, pieceContacts, colours, looks]);
}
