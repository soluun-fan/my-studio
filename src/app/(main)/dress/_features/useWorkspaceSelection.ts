"use client";

import { useState } from "react";

/** Shared selection for the canvas, object browser and property editor: selected piece, hovered edge, hidden pieces. */
export function useWorkspaceSelection() {
  const [selectedPieceId, setSelectedPieceId] = useState<string | null>(null);
  const [hoveredEdgeId, setHoveredEdgeId] = useState<string | null>(null);
  const [hiddenPieceIds, setHiddenPieceIds] = useState<string[]>([]);

  const togglePieceHidden = (pieceId: string) =>
    setHiddenPieceIds((current) => (current.includes(pieceId) ? current.filter((id) => id !== pieceId) : [...current, pieceId]));

  return {
    selectedPieceId,
    selectPiece: setSelectedPieceId,
    hoveredEdgeId,
    hoverEdge: setHoveredEdgeId,
    hiddenPieceIds,
    togglePieceHidden,
    showAllPieces: () => setHiddenPieceIds([]),
  };
}
