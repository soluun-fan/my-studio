import type { FreePiece } from "@/types/freePiece";
import type { DraftedPattern, GarmentSpec } from "@/types/pattern";
import { draftDressPattern } from "./draftDressPattern";
import { draftPantsPattern } from "./draftPantsPattern";
import { draftSkirtPattern } from "./draftSkirtPattern";
import { draftTeePattern } from "./draftTeePattern";
import { editedPattern } from "./editedPattern";
import { withEdgeAllowances } from "./withEdgeAllowances";
import { freePatternPiece } from "./freePatternPiece";
import { garmentKind } from "./garmentKind";

/**
 * Drafts and lays out every piece of the spec's garment (cm), adds the pieces drawn by hand where they were drawn, then applies
 * what was moved, added, bent and scaled by hand to drafted and drawn pieces alike.
 */
export function draftPattern(spec: GarmentSpec): DraftedPattern {
  const kindDraft = draftKind(spec);
  const drafted = spec.freePieces?.length ? withFreePieces(kindDraft, spec.freePieces) : kindDraft;
  const edited = spec.pointMoves || spec.pieceScales || spec.outlineEdits ? editedPattern(drafted, spec.pointMoves ?? {}, spec.pieceScales, spec.outlineEdits) : drafted;
  return withEdgeAllowances(edited, spec.allowances);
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

/** The drafted pattern with the drawn pieces after its own; the sheet grows to take them in. */
function withFreePieces(pattern: DraftedPattern, freePieces: FreePiece[]): DraftedPattern {
  const drawn = freePieces.map(freePatternPiece);
  const right = Math.max(pattern.width, ...drawn.map(({ bounds }) => bounds.maxX + 2));
  const bottom = Math.max(pattern.height, ...drawn.map(({ bounds }) => bounds.maxY + 2));
  return { ...pattern, pieces: [...pattern.pieces, ...drawn], width: right, height: bottom };
}
