"use client";

import { useState } from "react";
import type { PieceId } from "@/types/pattern";

/**
 * Shared between the 3D garment and the 2D pattern.
 * Clicking a 3D piece selects that piece;
 * clicking a 2D piece only selects it.
 */
export function usePieceSelection() {
  const [selectedPiece, setSelectedPiece] = useState<PieceId | null>(null);
  const [isExploded, setIsExploded] = useState(false);

  const clickGarmentPiece = (piece: PieceId) => {
    setSelectedPiece(piece);
  };

  const toggleExploded = () => setIsExploded((exploded) => !exploded);

  return { selectedPiece, isExploded, selectPiece: setSelectedPiece, clickGarmentPiece, toggleExploded };
}
