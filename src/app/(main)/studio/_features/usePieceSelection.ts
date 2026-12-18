"use client";

import { useState } from "react";
import type { ClothPieceId } from "@/types/freePiece";
import type { PickedSegment } from "@/types/outlineEdits";
import { useRegisterCommands } from "./useRegisterCommands";

/**
 * Shared between the 3D garment, the 2D pattern and the Property Editor: the pieces selected (shift-click adds or takes one
 * away, as in CLO; the last one picked is the one panels show) and, with the edit tool, the outline edge picked on it. Clicking
 * a 3D piece toggles the exploded view and selects that piece; clicking a 2D piece only selects it. Selecting another piece
 * lets go of the edge.
 */
export function usePieceSelection() {
  const [selectedPieces, setSelectedPieces] = useState<ClothPieceId[]>([]);
  const [pickedEdge, setPickedEdge] = useState<PickedSegment | null>(null);
  /** The seam picked with a 2D sewing tool (C3), by `Seam.id`: the sewing panel and the Property Editor's seam fold (D4) read it. */
  const [pickedSeam, pickSeam] = useState<string | null>(null);
  const [isExploded, setIsExploded] = useState(false);
  /** Sewing › Show sewing lines (C3): the seams on the 2D sheet and the threads in 3D; a sewing tool shows its seams anyway. */
  const [showSeams, setShowSeams] = useState(true);
  useRegisterCommands({ "sew.show": { run: () => setShowSeams(!showSeams), isEnabled: true, isChecked: showSeams } });
  const selectedPiece = selectedPieces.at(-1) ?? null;

  const selectAll = (pieces: ClothPieceId[]) => {
    setSelectedPieces(pieces);
    setPickedEdge((edge) => (edge && pieces.at(-1) === edge.piece ? edge : null));
  };
  const selectPiece = (piece: ClothPieceId | null, isAdding = false) => {
    if (!piece) return selectAll([]);
    if (!isAdding) return selectAll([piece]);
    selectAll(selectedPieces.includes(piece) ? selectedPieces.filter((id) => id !== piece) : [...selectedPieces, piece]);
  };
  // A box or lasso on the 2D sheet: those pieces, or (Shift) the selection with them added.
  const pickPieces = (pieces: ClothPieceId[], isAdding: boolean) =>
    selectAll(isAdding ? [...selectedPieces.filter((id) => !pieces.includes(id)), ...pieces] : pieces);
  // A plain click on a 3D piece selects it and toggles the exploded view; Shift adds or removes it and leaves the view.
  const clickGarmentPiece = (piece: ClothPieceId, isAdding = false) => {
    selectPiece(piece, isAdding);
    if (!isAdding) setIsExploded((exploded) => !exploded);
  };
  const pickEdge = (edge: PickedSegment | null) => {
    setPickedEdge(edge);
    if (edge) setSelectedPieces([edge.piece]);
  };
  const toggleExploded = () => setIsExploded((exploded) => !exploded);

  return { selectedPiece, selectedPieces, pickedEdge, pickedSeam, pickSeam, showSeams, isExploded, selectPiece, selectAll, pickPieces, pickEdge, clickGarmentPiece, toggleExploded };
}
