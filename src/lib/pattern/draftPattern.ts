import type { DraftedPattern, GarmentSpec } from "@/types/pattern";
import { draftDressPattern } from "./draftDressPattern";
import { draftPantsPattern } from "./draftPantsPattern";
import { draftSkirtPattern } from "./draftSkirtPattern";
import { draftTeePattern } from "./draftTeePattern";
import { editedPattern } from "./editedPattern";
import { garmentKind } from "./garmentKind";

/** Drafts and lays out every piece of the spec's garment (cm), with the outline points moved and pieces scaled by hand. */
export function draftPattern(spec: GarmentSpec): DraftedPattern {
  const drafted = draftKind(spec);
  return spec.pointMoves || spec.pieceScales || spec.outlineEdits ? editedPattern(drafted, spec.pointMoves ?? {}, spec.pieceScales, spec.outlineEdits) : drafted;
}

function draftKind(spec: GarmentSpec): DraftedPattern {
  switch (garmentKind(spec)) {
    case "dress":
      return draftDressPattern(spec);
    case "skirt":
      return draftSkirtPattern(spec);
    case "pants":
      return draftPantsPattern(spec);
    default:
      return draftTeePattern(spec);
  }
}
