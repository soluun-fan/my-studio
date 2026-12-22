import type { DraftedPattern, GarmentSpec } from "@/types/pattern";
import { draftBlazerPattern } from "./draftBlazerPattern";
import { draftDeelPattern } from "./draftDeelPattern";
import { draftDressPattern } from "./draftDressPattern";
import { draftJacketPattern } from "./draftJacketPattern";
import { draftPantsPattern } from "./draftPantsPattern";
import { draftSkirtPattern } from "./draftSkirtPattern";
import { draftTeePattern } from "./draftTeePattern";
import { draftVestPattern } from "./draftVestPattern";
import { garmentKind } from "./garmentKind";

/** The pieces the spec's kind of garment is drafted with, before drawn and generated pieces and edits by hand (`draftPattern`). */
export function draftKindPattern(spec: GarmentSpec): DraftedPattern {
  // A garment of drawn pieces only: an empty sheet, which `withFreePieces` grows to take them in.
  if (spec.isDrawnOnly) return { pieces: [], width: 0, height: 0, armholeLength: 0, sleeveCapLength: 0, necklineLength: 0, neckbandLength: 0, seamMismatch: 0 };
  switch (garmentKind(spec)) {
    case "dress":
      return draftDressPattern(spec);
    case "skirt":
      return draftSkirtPattern(spec);
    case "pants":
      return draftPantsPattern(spec);
    case "deel":
      return draftDeelPattern(spec);
    case "vest":
      return draftVestPattern(spec);
    case "jacket":
      return spec.style.jacketCut === "blazer" ? draftBlazerPattern(spec) : draftJacketPattern(spec);
    default:
      return draftTeePattern(spec);
  }
}
