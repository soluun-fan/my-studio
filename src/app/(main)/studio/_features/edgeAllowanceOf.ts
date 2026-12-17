import { HEM_ALLOWANCE } from "@/lib/pattern/hemAllowance";
import { outlineSegments } from "@/lib/pattern/outlineSegments";
import { partKeyOf } from "@/lib/pattern/partKeyOf";
import type { CornerStyle } from "@/types/allowance";
import type { GarmentSpec, OutlineSegment, PatternPiece } from "@/types/pattern";

/** What the seam allowance editor shows for one picked edge (plan B6). */
export type EdgeAllowanceView = {
  /** The drafted segment's key, as `GarmentSpec.allowances` keeps it. */
  key: string;
  kind: "seam" | "hem" | "fold";
  /** Width (cm) the cut line uses now: set by hand, else the garment's (hems 2.5 cm, folds none). */
  width: number;
  /** The style of the corner at the edge's end, where it meets the next edge. */
  corner: CornerStyle;
  isSet: boolean;
};

const kindOf = (segment: OutlineSegment) => (segment.onFold ? "fold" : segment.isHem ? "hem" : "seam");

/**
 * The allowance of edge `index` of a piece, read as `finishPiece` cuts it: a piece edited with added points names each part's
 * drafted segment in `partKeys`, so setting one part sets the whole drafted edge, as the engine keeps it.
 */
export function edgeAllowanceOf(spec: GarmentSpec, piece: PatternPiece, index: number): EdgeAllowanceView | null {
  const segments = outlineSegments(piece);
  const at = segments[index];
  if (!at) return null;
  const partKey = piece.partKeys?.[index];
  const key = partKey ? partKeyOf(partKey).segment : at.start.name;
  const kind = kindOf(at.segment), set = spec.allowances?.[piece.id]?.[key];
  const next = segments[(index + 1) % segments.length].segment;
  const kinds = [kind, kindOf(next)];
  const fallbackCorner: CornerStyle = kinds.includes("hem") && kinds.includes("seam") ? "turnedBack" : "mitred";
  const fallbackWidth = kind === "fold" ? 0 : kind === "hem" ? HEM_ALLOWANCE : piece.allowance;
  return { key, kind, width: kind === "fold" ? 0 : set?.width ?? fallbackWidth, corner: set?.corner ?? fallbackCorner, isSet: set !== undefined };
}
