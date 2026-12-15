"use client";

import { useRegisterCommands } from "./useRegisterCommands";

/** Highest layer a piece may have, as `pieceContactsSchema` allows. */
const TOP_LAYER = 9;

/**
 * 3D Garment ▸ Layer: puts the selected piece one layer further out (after the top layer, back to 0). Registered only while
 * a piece is selected, so the menu entry is greyed without one.
 */
export function usePieceLayerCommand(layer: number, setLayer: (layer: number) => void) {
  useRegisterCommands({ "piece.layer": { run: () => setLayer(layer >= TOP_LAYER ? 0 : layer + 1), isEnabled: true } });
}
