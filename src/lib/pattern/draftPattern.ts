import { withPartPieces } from "@/lib/parts/withPartPieces";
import type { FreePiece } from "@/types/freePiece";
import type { DraftedPattern, GarmentSpec } from "@/types/pattern";
import { draftKindPattern } from "./draftKindPattern";
import { editedPattern } from "./editedPattern";
import { partEdgesOf } from "./partEdgesOf";
import { trimEdgesOf } from "@/lib/ornaments/trimEdgesOf";
import { withEdgeAllowances } from "./withEdgeAllowances";
import { freePatternPiece } from "./freePatternPiece";
import { linkedFreePieces } from "./linkedFreePieces";
import { mirroredOutline } from "./mirroredOutline";

/**
 * Drafts and lays out every piece of the spec's garment (cm), adds the pieces drawn by hand where they were drawn, then applies
 * what was moved, added, bent and scaled by hand to drafted and drawn pieces alike, and cuts the generated parts to fit.
 */
export function draftPattern(spec: GarmentSpec): DraftedPattern {
  const kindDraft = draftKindPattern(spec);
  const freePieces = spec.freePieces?.length ? linkedFreePieces(spec.freePieces) : undefined;
  const drafted = freePieces ? withFreePieces(kindDraft, freePieces) : kindDraft;
  const edited = spec.pointMoves || spec.pieceScales || spec.outlineEdits ? editedPattern(drafted, spec.pointMoves ?? {}, spec.pieceScales, spec.outlineEdits) : drafted;
  const linked = freePieces?.some(({ mirror }) => mirror) && edited !== drafted ? withMirrorsFollowing(edited, freePieces) : edited;
  // Generated parts are cut to the edges as edited, and shaped by their own numbers only; a garment that takes none is drafted without.
  const whole = spec.addedParts?.length && (partEdgesOf(spec).length || trimEdgesOf(spec).length) ? withPartPieces(linked, spec) : linked;
  return withEdgeAllowances(whole, spec.allowances);
}

/** The drafted pattern with the drawn pieces after its own; the sheet grows to take them in. */
function withFreePieces(pattern: DraftedPattern, freePieces: FreePiece[]): DraftedPattern {
  const drawn = freePieces.map(freePatternPiece);
  const right = Math.max(pattern.width, ...drawn.map(({ bounds }) => bounds.maxX + 2));
  const bottom = Math.max(pattern.height, ...drawn.map(({ bounds }) => bounds.maxY + 2));
  return { ...pattern, pieces: [...pattern.pieces, ...drawn], width: right, height: bottom };
}

/** Each linked mirror (B7) drawn again from its source as edited in 2D: an edit on the source shows on its mirror, one on the mirror is dropped. */
function withMirrorsFollowing(pattern: DraftedPattern, freePieces: FreePiece[]): DraftedPattern {
  const pieces = pattern.pieces.map((piece) => {
    const free = freePieces.find(({ id }) => id === piece.id);
    const source = free?.mirror && pattern.pieces.find(({ id }) => id === free.mirror!.of);
    if (!free?.mirror || !source) return piece;
    return freePatternPiece({ ...free, ...mirroredOutline(source.start, source.outline, free.mirror.at) });
  });
  return { ...pattern, pieces };
}
