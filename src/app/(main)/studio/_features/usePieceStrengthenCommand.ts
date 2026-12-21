"use client";

import { useRegisterCommands } from "./useRegisterCommands";

/** How many times harder a piece bends when 3D Garment ▸ Strengthen is ticked, as a fusible interfacing does. */
const STRENGTHENED = 4;

/**
 * 3D Garment ▸ Strengthen (plan D2) for the selected piece: ticked while the piece is strengthened at all; it strengthens a plain
 * piece 4 × and puts a strengthened one back to its fabric. Registered only while a piece is selected, so it is greyed without one.
 */
export function usePieceStrengthenCommand(factor: number | undefined, setFactor: (factor: number | undefined) => void) {
  const isOn = (factor ?? 1) > 1;
  useRegisterCommands({ "piece.strengthen": { run: () => setFactor(isOn ? undefined : STRENGTHENED), isEnabled: true, isChecked: isOn } });
}
