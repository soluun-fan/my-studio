"use client";

import { useState } from "react";
import { fillTemplate } from "@/lib/i18n/fillTemplate";
import { useDictionary } from "@/lib/i18n/useDictionary";
import { pieceLabel } from "@/lib/pattern/pieceLabel";
import type { ClothPieceId, FreePieceId } from "@/types/freePiece";
import type { PieceFlags } from "@/types/pieceFlags";
import type { DraftedPattern, GarmentSpec } from "@/types/pattern";
import { copiedShape, type CopiedShape } from "./copiedShape";
import { mirroredShape } from "./mirroredShape";
import { shapeMovedTo } from "./shapeMovedTo";
import type { useFreePieces } from "./useFreePieces";
import type { usePieceSelection } from "./usePieceSelection";
import { useRegisterCommands } from "./useRegisterCommands";
import { useSelectionKeys } from "./useSelectionKeys";
import { symmetricShapes } from "./symmetricShapes";

type ClipboardInput = {
  spec: GarmentSpec; pattern: DraftedPattern; flags: PieceFlags;
  selection: ReturnType<typeof usePieceSelection>; drawn: ReturnType<typeof useFreePieces>;
  /** Deleted pieces: their fabric and simulation settings are forgotten with them, so a piece drawn later under the same id starts plain. */
  onDeleted: (pieces: FreePieceId[]) => void;
};

/** Room (cm) between pasted pieces, and from the sheet's pieces. */
const GAP_CM = 4;

const isDrawn = (id: ClothPieceId): id is FreePieceId => id.startsWith("free-");

/**
 * CLO's piece clipboard and selection commands (plan A8): select all (Ctrl+A), select none (Esc), copy (Ctrl+C), paste (Ctrl+V),
 * mirror paste (Ctrl+Shift+V), duplicate (Ctrl+D) and delete (Del). Pasted pieces are drawn pieces, one undo step each time, and
 * become the selection. Only drawn pieces can be deleted: drafted ones come from the garment's style (hide them instead).
 * Hidden pieces are not selected by Ctrl+A; locked ones are not deleted.
 */
export function usePieceClipboard({ spec, pattern, flags, selection, drawn, onDeleted }: ClipboardInput) {
  const t = useDictionary();
  const [copied, setCopied] = useState<CopiedShape[]>([]);
  const chosen = pattern.pieces.filter((piece) => selection.selectedPieces.includes(piece.id));
  const deletable = chosen.map(({ id }) => id).filter(isDrawn).filter((id) => !flags[id]?.locked);
  const copiesOf = () => chosen.map((piece) => {
    const own = spec.freePieces?.find(({ id }) => id === piece.id);
    return copiedShape(piece, own, fillTemplate(t.selection.copyName, { name: own?.name ?? pieceLabel(piece, t.pattern.pieces) }));
  });
  // Copies are laid side by side to the right of the sheet's pieces, clear of them, as the 3D pen lays its pieces.
  const paste = (shapes: CopiedShape[]) => {
    if (shapes.length === 0) return;
    let x = pattern.width + GAP_CM;
    const laid = shapes.map((shape) => {
      const moved = { ...shape, ...shapeMovedTo(shape, { x, y: GAP_CM }) };
      x = Math.max(...[moved.start, ...moved.outline.map((segment) => segment.to)].map((point) => point.x)) + GAP_CM;
      return moved;
    });
    selection.selectAll(drawn.addAll(laid, (n) => String(n)));
  };
  const commands = {
    "select.all": { run: () => selection.selectAll(pattern.pieces.map(({ id }) => id).filter((id) => !flags[id]?.hidden)), isEnabled: pattern.pieces.length > 0 },
    "select.none": { run: () => selection.selectPiece(null), isEnabled: selection.selectedPieces.length > 0 },
    "piece.copy": { run: () => setCopied(copiesOf()), isEnabled: chosen.length > 0 },
    "piece.paste": { run: () => paste(copied), isEnabled: copied.length > 0 },
    "piece.pasteMirror": { run: () => paste(copied.map((shape) => ({ ...shape, ...mirroredShape(shape) }))), isEnabled: copied.length > 0 },
    "pattern.symmetric": { run: () => { const shapes = symmetricShapes(chosen, spec.freePieces ?? [], t.selection.mirrorName, pattern.width + GAP_CM, GAP_CM); selection.selectAll(drawn.addAll(shapes, (n) => String(n))); }, isEnabled: symmetricShapes(chosen, spec.freePieces ?? [], "", 0, GAP_CM).length > 0 },
    "piece.duplicate": { run: () => paste(copiesOf()), isEnabled: chosen.length > 0 },
    "piece.delete": { run: () => { drawn.removeAll(deletable); onDeleted(deletable); selection.selectPiece(null); }, isEnabled: deletable.length > 0 },
  } as const;
  useRegisterCommands(commands);
  useSelectionKeys(commands);
}
