"use client";

import type { PieceState } from "@/types/layers";
import { useRegisterCommands } from "./useRegisterCommands";

/**
 * 3D Garment ▸ Freeze / Deactivate / Solidify (plan D2) for the selected piece: each turns its state on, or back to normal when
 * it is already on (ticked in the menu). Registered only while a piece is selected, so the entries are greyed without one.
 */
export function usePieceStateCommands(state: PieceState | undefined, setState: (state: PieceState | undefined) => void) {
  const toggle = (next: PieceState) => ({ run: () => setState(state === next ? undefined : next), isEnabled: true, isChecked: state === next });
  useRegisterCommands({ "piece.freeze": toggle("frozen"), "piece.deactivate": toggle("off"), "piece.solidify": toggle("solid") });
}
