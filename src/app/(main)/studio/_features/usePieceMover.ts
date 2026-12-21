"use client";

import { type Dispatch, type SetStateAction, useEffect, useState } from "react";
import { type PieceMove, withMovedPiece } from "@/lib/garment/withMovedPiece";
import { withoutPieceMoves } from "@/lib/garment/withoutPieceMoves";
import type { DrapedPart } from "@/types/drape";
import type { ClothPieceId } from "@/types/freePiece";
import type { GarmentSpec } from "@/types/pattern";
import { useRegisterCommands } from "./useRegisterCommands";

/** One nudge: 6° round the body, 2 cm up or down, 1 cm out, 15° of turn. */
const STEP = { around: Math.PI / 30, up: 0.02, out: 0.01, spin: 15 } as const;
/** The second cut of a pair (right sleeve, a drawn piece's mirror) moves as the mirror image of the first. */
const isMirror = (key: string) => /Right$|-pair$/.test(key);
const KEYS: Record<string, [PieceMove, PieceMove]> = {
  ArrowLeft: [{ around: -STEP.around }, { spin: -STEP.spin }], ArrowRight: [{ around: STEP.around }, { spin: STEP.spin }],
  ArrowUp: [{ up: STEP.up }, { out: STEP.out }], ArrowDown: [{ up: -STEP.up }, { out: -STEP.out }],
};

/**
 * Moving pieces by hand in 3D (D9, CLO's moving a piece before simulating): with the tool on and a piece selected, a nudge moves
 * every cut of it (a pair as mirror images) round the body, up, out or turned, stored in `spec.arrangement` (one undo step, saved,
 * drape key); "Reset piece place" puts it back on its arrangement point or where its garment lays it. Off while the user simulates
 * by hand; the live preview a nudge starts keeps it on.
 */
export function usePieceMover(spec: GarmentSpec, onSpec: Dispatch<SetStateAction<GarmentSpec>> | undefined, parts: readonly Pick<DrapedPart, "key" | "pieceId">[] | null, selectedPiece: ClothPieceId | null, isAvailable: boolean) {
  const [wantsOn, setWantsOn] = useState(false);
  const canMove = isAvailable && parts !== null && onSpec !== undefined;
  const isOn = wantsOn && canMove;
  const keys = selectedPiece && parts ? parts.filter(({ pieceId }) => pieceId === selectedPiece).map(({ key }) => key) : [];
  const isMoved = keys.some((key) => typeof spec.arrangement?.[key] === "object");
  const nudge = (move: PieceMove) => {
    if (!onSpec || !keys.length) return;
    const mirrored = { ...move, ...(move.around ? { around: -move.around } : {}), ...(move.spin ? { spin: -move.spin } : {}) };
    onSpec((current) => ({ ...current, arrangement: keys.reduce((placed, key) => withMovedPiece(placed, key, isMirror(key) && keys.length === 2 ? mirrored : move), current.arrangement) }));
  };
  const reset = () => onSpec?.((current) => ({ ...current, arrangement: withoutPieceMoves(current.arrangement, keys) }));
  useRegisterCommands({
    "tool.movePiece": { run: () => setWantsOn(!isOn), isEnabled: canMove, isChecked: isOn },
    "piece.resetPlace": { run: reset, isEnabled: canMove && isMoved },
  });
  useEffect(() => {
    if (!isOn) return;
    const onKey = (event: KeyboardEvent) => {
      const move = KEYS[event.key], target = event.target as HTMLElement | null;
      if (!move || target?.closest("input, textarea, select, [contenteditable]")) return;
      event.preventDefault();
      nudge(move[event.shiftKey ? 1 : 0]);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });
  return { isOn, hasPiece: keys.length > 0, isMoved, nudge, reset, step: STEP };
}
