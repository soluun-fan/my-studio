import { pieceTacks } from "@/lib/garment/pieceTacks";
import type { CutGarment } from "@/lib/garment/cutGarment";
import type { Button, Buttonhole } from "@/types/buttons";
import type { GarmentDesign } from "@/types/garment";
import type { PieceContacts, TackChain } from "@/types/layers";

/**
 * The trims' tacks (G1, as engine2 asked: their own builder, the same `TackChain` as D8's tacks, merged by `pieceDrapeState`):
 * each buttoned button's spot of cloth held fast to its buttonhole's, as a button through its hole holds two pieces together.
 * The ends are found as D8 finds them (`pieceTacks`: nearest mesh point, the nearer cut or mirrored point by where the cloth
 * lies, `positions`). Undefined when nothing is buttoned.
 */
export function trimTacks(design: GarmentDesign, cut: CutGarment, positions: Float64Array, trims: { buttons: Button[]; holes: Buttonhole[] }): TackChain | undefined {
  const contacts: PieceContacts = {};
  for (const button of trims.buttons) {
    const hole = button.holeId && trims.holes.find(({ id }) => id === button.holeId);
    if (!hole) continue;
    const contact = (contacts[button.piece] ??= {});
    (contact.tacks ??= []).push({ at: button.at, to: { piece: hole.piece, at: hole.at }, strength: 1 });
  }
  return Object.keys(contacts).length ? pieceTacks(design, cut, positions, contacts) : undefined;
}
