"use client";

import type { Dispatch, SetStateAction } from "react";
import { useDictionary } from "@/lib/i18n/useDictionary";
import { isEdgeSewn } from "@/lib/trims/isEdgeSewn";
import { withTackedTie } from "@/lib/trims/withTackedTie";
import { FRESH_CONTACT } from "@/lib/trims/freshContact";
import { withTie } from "@/lib/trims/withTie";
import type { FabricId } from "@/types/fabric";
import type { ClothPieceId } from "@/types/freePiece";
import type { PieceContact } from "@/types/layers";
import type { PickedSegment } from "@/types/outlineEdits";
import type { DraftedPattern, GarmentSpec } from "@/types/pattern";
import { useRegisterCommands } from "./useRegisterCommands";
import { useSeamList } from "./useSeamList";

/** Room (cm) between the pattern and a new tie drawn beside it on the sheet. */
const GAP_CM = 5;

/**
 * Sewing ▸ Tie (ready-made trims): a tie sewn by its top to the middle of the edge picked in 2D, hanging from there; on an edge
 * sewn already (an edge takes one seam), tacked onto it instead (`withTackedTie`). Named as the command, numbered. Greyed without
 * a picked edge. The drafted seams are asked for only while an edge is picked. One gesture, so one undo step.
 */
export function useTieCommand(spec: GarmentSpec, pattern: DraftedPattern, setSpec: Dispatch<SetStateAction<GarmentSpec>>, edge: PickedSegment | null, setContact: (piece: ClothPieceId, change: PieceContact) => void, setFabric: (piece: ClothPieceId, fabric: FabricId | null) => void) {
  const label = useDictionary().menus.commands["sew.tie"];
  const at = { x: pattern.width + GAP_CM, y: 0 };
  const draftIds = useSeamList(edge ? spec : null).groups?.flatMap(({ ids }) => ids) ?? [];
  const canTie = edge !== null && withTie(spec, pattern, edge, at, label) !== undefined;
  const name = `${label} ${(spec.freePieces?.length ?? 0) + 1}`;
  const tie = () => {
    if (!edge) return;
    const tacked = isEdgeSewn(spec, pattern, edge, draftIds) ? withTackedTie(spec, pattern, edge, at, name) : undefined;
    const sewn = tacked ? undefined : withTie(spec, pattern, edge, at, name);
    const next = tacked?.spec ?? sewn;
    const piece = next?.freePieces?.at(-1)?.id;
    if (!next || !piece) return;
    setSpec(next);
    // Cut from the garment's own fabric, with nothing left from a deleted piece of the same number (D-64).
    setContact(piece, { ...FRESH_CONTACT, ...tacked?.contact });
    setFabric(piece, null);
  };
  useRegisterCommands({ "sew.tie": { run: tie, isEnabled: canTie } });
}
