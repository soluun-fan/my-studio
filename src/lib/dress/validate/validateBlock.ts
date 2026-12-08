import type { DraftedBlock, ValidationResult } from "@/types/dress";
import { checkClosedOutline } from "./checkClosedOutline";
import { checkDartLegs } from "./checkDartLegs";

/** The SPEC §8 checks that apply to a bare block (M0): closed outlines and dart legs, per piece. */
export function validateBlock(block: DraftedBlock): ValidationResult[] {
  return block.pieces.flatMap((piece) =>
    piece.darts.length > 0 ? [checkClosedOutline(piece), checkDartLegs(piece)] : [checkClosedOutline(piece)],
  );
}
