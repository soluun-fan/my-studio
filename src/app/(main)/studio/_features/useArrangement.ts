"use client";

import { type Dispatch, type SetStateAction, useState } from "react";
import { withArrangedPiece } from "@/lib/garment/withArrangedPiece";
import type { ArrangeTool, ArrangementPointId } from "@/types/arrangement";
import type { DrapedGarment } from "@/types/drape";
import type { ClothPieceId } from "@/types/freePiece";
import type { GarmentSpec } from "@/types/pattern";
import { useRegisterCommands } from "./useRegisterCommands";

/** Nothing placed by a point yet. */
const NONE = {};

/**
 * The 3D window's arrangement points (C6, CLO's Show Arrangement Points, Shift+F): with a piece selected, a click on a point puts
 * the piece's middle there (`spec.arrangement`, one undo step, saved with the design). Off while the cloth is simulated: a
 * running cloth keeps its own positions. "Reset 3D arrangement" puts every piece back where its garment lays it.
 */
export function useArrangement(spec: GarmentSpec, onSpec: Dispatch<SetStateAction<GarmentSpec>> | undefined, garment: DrapedGarment | null, selectedPiece: ClothPieceId | null, isAvailable: boolean): ArrangeTool {
  const [wantsOn, setWantsOn] = useState(false);
  const canArrange = isAvailable && garment !== null && onSpec !== undefined;
  const isOn = wantsOn && canArrange;
  const placed = spec.arrangement ?? NONE;
  const selectedKeys = selectedPiece && garment ? garment.parts.filter(({ pieceId }) => pieceId === selectedPiece).map(({ key }) => key) : [];
  const place = (point: ArrangementPointId) => {
    if (!onSpec || !selectedKeys.length) return;
    onSpec((current) => ({ ...current, arrangement: withArrangedPiece(current.arrangement, selectedKeys, point) }));
  };
  useRegisterCommands({
    "tool.arrange": { run: () => setWantsOn(!isOn), isEnabled: canArrange, isChecked: isOn },
    "arrange.reset": { run: () => onSpec?.((current) => ({ ...current, arrangement: undefined })), isEnabled: isAvailable && onSpec !== undefined && Object.keys(placed).length > 0 },
  });
  return { isOn, placed, selectedKeys, place };
}
