import type { PieceId } from "@/types/pattern";
import type { PrintPlan } from "@/types/prints";
import { SHOWN_CUT_FROM } from "./shownCutFrom";

type PieceDyes = NonNullable<PrintPlan["pieces"]>;

/**
 * Each 3D part's own colour and print (D-72): a part's own where it has one, else the pattern piece it is cut from (a deel's back,
 * fronts and sleeves take its body's). Display only: the drape never reads it. The plan itself when no part borrows a colour.
 */
export function partDyesOf(pieces: PieceDyes | undefined): PieceDyes | undefined {
  if (!pieces) return pieces;
  const borrowed: PieceDyes = {};
  for (const [part, source] of Object.entries(SHOWN_CUT_FROM) as [PieceId, PieceId][]) {
    if (!pieces[part] && pieces[source]) borrowed[part] = pieces[source];
  }
  return Object.keys(borrowed).length > 0 ? { ...pieces, ...borrowed } : pieces;
}
