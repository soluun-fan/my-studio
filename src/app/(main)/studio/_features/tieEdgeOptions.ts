import { outlineSegments } from "@/lib/pattern/outlineSegments";
import { pieceLabel } from "@/lib/pattern/pieceLabel";
import { withTie } from "@/lib/trims/withTie";
import type { Dictionary } from "@/types/i18n";
import type { DraftedPattern, GarmentSpec } from "@/types/pattern";
import { segmentName } from "./segmentName";

/** Offer exactly the edges the existing tie command can use, with readable piece and edge names. */
export function tieEdgeOptions(spec: GarmentSpec, pattern: DraftedPattern, text: Dictionary) {
  return pattern.pieces.flatMap((piece) => {
    const segments = outlineSegments(piece);
    return segments.flatMap(({ index }) => {
      const edge = { piece: piece.id, index };
      if (!withTie(spec, pattern, edge, { x: pattern.width + 5, y: 0 }, "")) return [];
      return [{ value: `${piece.id}:${index}`, edge,
        label: `${pieceLabel(piece, text.pattern.pieces)} · ${segmentName(segments.map(({ segment }) => segment), index, text.segments)}` }];
    });
  });
}
