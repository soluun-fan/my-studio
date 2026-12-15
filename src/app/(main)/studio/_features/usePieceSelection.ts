"use client";

import { useState } from "react";
import type { ClothPieceId } from "@/types/freePiece";
import type { PickedSegment } from "@/types/outlineEdits";

/**
 * Shared between the 3D garment, the 2D pattern and the Property Editor: the piece selected and, with the edit tool, the outline
 * edge picked on it. Clicking a 3D piece toggles the exploded view and selects that piece; clicking a 2D piece only selects it.
 * Selecting another piece lets go of the edge.
 */
export function usePieceSelection() {
  const [selectedPiece, setSelectedPiece] = useState<ClothPieceId | null>(null);
  const [pickedEdge, setPickedEdge] = useState<PickedSegment | null>(null);
  const [isExploded, setIsExploded] = useState(false);

  const selectPiece = (piece: ClothPieceId | null) => {
    setSelectedPiece(piece);
    setPickedEdge((edge) => (edge && edge.piece === piece ? edge : null));
  };
  const clickGarmentPiece = (piece: ClothPieceId) => {
    selectPiece(piece);
    setIsExploded((exploded) => !exploded);
  };
  const pickEdge = (edge: PickedSegment | null) => {
    setPickedEdge(edge);
    if (edge) setSelectedPiece(edge.piece);
  };
  const toggleExploded = () => setIsExploded((exploded) => !exploded);

  return { selectedPiece, pickedEdge, isExploded, selectPiece, pickEdge, clickGarmentPiece, toggleExploded };
}
