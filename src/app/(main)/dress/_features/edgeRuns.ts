import type { DressPiece } from "@/types/dressPattern";
import type { Point } from "@/types/pattern";

const xy = (p: Point) => `${Math.round(p.x * 100) / 100} ${Math.round(p.y * 100) / 100}`;

/**
 * Open SVG paths, one per run of consecutive segments sharing an edgeId (dart legs skipped).
 * Used as invisible hit areas so hovering an edge can highlight its partner seam.
 */
export function edgeRuns(piece: DressPiece): { edgeId: string; d: string }[] {
  const runs: { edgeId: string; d: string }[] = [];
  let from = piece.start;
  for (const segment of piece.outline) {
    const draw = segment.kind === "line" ? `L${xy(segment.to)}` : `C${xy(segment.c1)} ${xy(segment.c2)} ${xy(segment.to)}`;
    const last = runs[runs.length - 1];
    if (segment.edgeId && last && last.edgeId === segment.edgeId && last.d.endsWith(xy(from))) {
      last.d += ` ${draw}`;
    } else if (segment.edgeId) {
      runs.push({ edgeId: segment.edgeId, d: `M${xy(from)} ${draw}` });
    }
    from = segment.to;
  }
  return runs;
}
