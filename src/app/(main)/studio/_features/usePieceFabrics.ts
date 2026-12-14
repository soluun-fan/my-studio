"use client";

import { useState } from "react";
import type { PieceFabrics } from "@/types/drape";
import type { FabricId } from "@/types/fabric";
import type { PieceId } from "@/types/pattern";

/** Which pieces are cut from another fabric than the garment's (CLO's fabric per pattern piece); null puts a piece back in the garment's. */
export function usePieceFabrics() {
  const [chosen, setChosen] = useState<PieceFabrics>({});
  const setPieceFabric = (piece: PieceId, fabric: FabricId | null) => setChosen((current) => {
    const next = { ...current };
    if (fabric) next[piece] = fabric;
    else delete next[piece];
    return next;
  });
  return { pieceFabrics: Object.keys(chosen).length > 0 ? chosen : undefined, setPieceFabric };
}
