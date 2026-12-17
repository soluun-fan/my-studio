"use client";

import { useEffect } from "react";
import type { PieceFabrics } from "@/types/drape";
import type { FabricId } from "@/types/fabric";
import type { ClothPieceId, FreePieceId } from "@/types/freePiece";

/**
 * After a cut (B9) the new half is cut from the same fabric as the piece it came from: the first half keeps the old id and its
 * fabric (`pieceFabrics`, kept outside the spec), so the second takes it too. Nothing for a piece in the garment's own fabric.
 */
export function useCutHalfFabric(lastCut: readonly [FreePieceId, FreePieceId] | null, pieceFabrics: PieceFabrics | undefined, setPieceFabric: (piece: ClothPieceId, fabric: FabricId | null) => void) {
  const fabric = lastCut ? pieceFabrics?.[lastCut[0]] : undefined;
  useEffect(() => {
    if (lastCut && fabric) setPieceFabric(lastCut[1], fabric);
    // Once per cut: the fabric read when the cut is made, not again when fabrics change later.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lastCut]);
}
