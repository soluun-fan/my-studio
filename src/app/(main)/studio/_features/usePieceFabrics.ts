"use client";

import { useState } from "react";
import type { PieceFabrics } from "@/types/drape";
import type { FabricId } from "@/types/fabric";
import type { ClothPieceId } from "@/types/freePiece";

/**
 * Which pieces are cut from another fabric than the garment's (CLO's fabric per pattern piece); null puts a piece back in the
 * garment's. Each other fabric may have a colour (`colours`, #rrggbb): an older save's, or a belt's; none is picked in the panels now.
 */
export function usePieceFabrics() {
  const [chosen, setChosen] = useState<PieceFabrics>({});
  const [colours, setColours] = useState<Partial<Record<FabricId, string>>>({});
  const setFabricColour = (fabric: FabricId, hex: string) => setColours((current) => ({ ...current, [fabric]: hex }));
  const setPieceFabric = (piece: ClothPieceId, fabric: FabricId | null) => setChosen((current) => {
    const next = { ...current };
    if (fabric) next[piece] = fabric;
    else delete next[piece];
    return next;
  });
  /** The choices saved in this browser. */
  const restore = (saved: { pieceFabrics: PieceFabrics; colours: Partial<Record<FabricId, string>> }) => { setChosen(saved.pieceFabrics); setColours(saved.colours); };
  return { pieceFabrics: Object.keys(chosen).length > 0 ? chosen : undefined, setPieceFabric, colours, setFabricColour, restore };
}
