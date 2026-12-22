"use client";

import type { Dispatch, SetStateAction } from "react";
import { useDictionary } from "@/lib/i18n/useDictionary";
import { FRESH_CONTACT } from "@/lib/trims/freshContact";
import { withBelt } from "@/lib/trims/withBelt";
import type { BeltType } from "@/types/belt";
import type { FabricId } from "@/types/fabric";
import type { ClothPieceId } from "@/types/freePiece";
import type { PieceContact } from "@/types/layers";
import type { DraftedPattern, GarmentSpec } from "@/types/pattern";
import { useRegisterCommands } from "./useRegisterCommands";

/** Room (cm) between the pattern and a new belt drawn beside it on the sheet, below where ties go. */
const GAP_CM = 5, BELOW_CM = 50;
/**
 * The belts the menu offers: those that stay at the waist over a loose garment (the stiff ones hold their round, the elastic is
 * cut snug). The soft sash is left out: it holds only in one exact setting and crosses the garment in others, until it can be tied.
 */
type OfferedBelt = Exclude<BeltType, "sash">;
const OFFERED: OfferedBelt[] = ["leather", "suede", "webbing", "elastic"];

/**
 * Sewing ▸ Belt ▸ leather, suede, webbing, elastic (ready-made trims): a strap of that type closed round the waist, dressed over the
 * garment once it is finished, cut from its own fabric with its type's stiffness and thickness. Named as the command, numbered.
 * Greyed when no drawn piece is left. Spec, contact and fabric change in one gesture, so one undo step.
 */
export function useBeltCommands(
  spec: GarmentSpec, pattern: DraftedPattern, setSpec: Dispatch<SetStateAction<GarmentSpec>>,
  setContact: (piece: ClothPieceId, change: PieceContact) => void, setFabric: (piece: ClothPieceId, fabric: FabricId | null) => void,
  colour: { all: Partial<Record<FabricId, string>>; set: (fabric: FabricId, hex: string) => void },
) {
  const labels = useDictionary().menus.commands;
  const at = { x: pattern.width + GAP_CM, y: BELOW_CM };
  const add = (type: OfferedBelt) => {
    const name = `${labels[`belt.${type}`]} ${(spec.freePieces?.length ?? 0) + 1}`;
    const added = withBelt(spec, type, at, name);
    if (!added) return;
    setSpec(added.spec);
    setContact(added.piece, { ...FRESH_CONTACT, ...added.contact });
    setFabric(added.piece, added.fabric);
    // Its fabric in the belt's own colour (leather brown), unless a colour was already picked for that fabric.
    if (added.fabric && added.hex && !colour.all[added.fabric]) colour.set(added.fabric, added.hex);
  };
  const canAdd = withBelt(spec, "leather", at, "") !== undefined;
  useRegisterCommands(Object.fromEntries(OFFERED.map((type) => [`belt.${type}`, { run: () => add(type), isEnabled: canAdd }])));
}
