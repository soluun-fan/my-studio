import { polygonArea } from "@/lib/dress/geometry/polygonArea";
import type { DraftedBlock } from "@/types/dress";
import type { WorkspacePiece } from "@/types/dressWorkspace";
import type { Dictionary } from "@/types/i18n";
import type { Point } from "@/types/pattern";

/** Panel data for the nett block pieces; bounds are moved into sheet coordinates (viewBox origin = 0, 0). */
export function blockWorkspacePieces(block: DraftedBlock, origin: Point, text: Dictionary["dress"]["sheet"]): WorkspacePiece[] {
  return block.pieces.map((piece, index) => {
    const points = [piece.start, ...piece.outline.map((segment) => segment.to)];
    const xs = points.map((point) => point.x);
    const ys = points.map((point) => point.y);
    const minX = Math.min(...xs);
    const minY = Math.min(...ys);
    return {
      id: piece.id,
      name: text.pieces[piece.id],
      colourIndex: index + 1,
      cutNote: text.nett,
      bounds: { x: minX - origin.x, y: minY - origin.y, width: Math.max(...xs) - minX, height: Math.max(...ys) - minY },
      area_cm2: Math.abs(polygonArea(points)) / 100,
      dartCount: piece.darts.length,
      edges: [],
    };
  });
}
