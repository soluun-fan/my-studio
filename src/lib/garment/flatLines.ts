import { flattenOutline } from "@/lib/pattern/flattenOutline";
import type { GarmentPiece } from "@/types/garment";
import type { PatternPiece, Point } from "@/types/pattern";

/** Seam line and cut line (m) of a cut piece: a piece on the fold opened out, the second of a pair mirrored. */
export function flatLines(piece: Pick<PatternPiece, "start" | "outline" | "cut" | "cutPoints">, isMirrored = false): GarmentPiece["lines"] {
  const { points, edgeKinds } = flattenOutline(piece.start, piece.outline);
  const metres = (line: Point[], mirror: 1 | -1) => line.map((point) => ({ x: (point.x * mirror) / 100, y: point.y / 100 }));
  const closed = (line: Point[]): Point[] => {
    if (piece.cut !== "fold") { const side = metres(line, isMirrored ? -1 : 1); return [...side, side[0]]; }
    // Start just after the fold, so each half is one open line from fold to fold.
    const fold = edgeKinds.indexOf("fold");
    const open = [...line.slice(fold + 1), ...line.slice(0, fold + 1)];
    const half = metres(open, 1);
    return [...half, ...metres(open, -1).reverse(), half[0]];
  };
  return [{ points: closed(points), isCut: false }, { points: closed(piece.cutPoints), isCut: true }];
}
