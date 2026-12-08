import { edgeAllowance } from "@/lib/dress/allowance/edgeAllowance";
import { polygonArea } from "@/lib/dress/geometry/polygonArea";
import { edgeLength } from "@/lib/dress/pattern/edgeLength";
import { fillTemplate } from "@/lib/i18n/fillTemplate";
import type { DressPattern, EdgeKind, PatternCheckResult } from "@/types/dressPattern";
import type { WorkspaceEdge, WorkspacePiece } from "@/types/dressWorkspace";
import type { Dictionary } from "@/types/i18n";
import type { PlacedPiece } from "./layoutPieces";

/** Panel data for every placed pattern piece: bounds on the sheet, edge lengths, allowances and seam partners. */
export function patternWorkspacePieces(
  pattern: DressPattern,
  placed: PlacedPiece[],
  checks: PatternCheckResult[],
  text: Dictionary["dress"],
): WorkspacePiece[] {
  const edgeNames: Record<string, string> = text.checks.edges;
  const pieceNames: Record<string, string> = text.pattern.pieces;
  const edgeLabel = (edgeId: string) => {
    const [pieceId, edgeKey] = edgeId.split(".");
    return `${pieceNames[pieceId] ?? pieceId} · ${edgeNames[edgeKey] ?? edgeKey}`;
  };
  const lengthOf = (edgeId: string) => {
    const owner = pattern.pieces.find((candidate) => edgeId.startsWith(`${candidate.id}.`));
    return owner ? edgeLength(owner, edgeId) : Number.NaN;
  };

  return placed.map(({ piece, offset }, index) => {
    const kinds = new Map<string, EdgeKind>();
    for (const segment of piece.outline) {
      if (segment.edgeId && !kinds.has(segment.edgeId)) kinds.set(segment.edgeId, segment.edge);
    }

    const edges: WorkspaceEdge[] = [...kinds.entries()].map(([edgeId, kind]) => {
      const pair = pattern.seams.find((seam) => seam.a === edgeId || seam.b === edgeId);
      const partnerId = pair ? (pair.a === edgeId ? pair.b : pair.a) : undefined;
      const check = pair && checks.find((result) => result.subject === `${pair.a} ↔ ${pair.b}`);
      return {
        edgeId,
        label: edgeLabel(edgeId),
        length_mm: lengthOf(edgeId),
        allowance_mm: edgeAllowance(kind, piece.hemAllowance),
        partner:
          pair && partnerId
            ? { edgeId: partnerId, label: edgeLabel(partnerId), length_mm: lengthOf(partnerId), intendedEase_mm: pair.intendedEase_mm, passed: check?.passed ?? false }
            : undefined,
      };
    });

    const xs = piece.cutLine.map((point) => point.x);
    const ys = piece.cutLine.map((point) => point.y);
    const minX = Math.min(...xs);
    const minY = Math.min(...ys);
    return {
      id: piece.id,
      name: pieceNames[piece.id] ?? piece.id,
      colourIndex: (index % 5) + 1,
      cutNote: `${fillTemplate(text.pattern.cutQty, { qty: piece.cutQty })}${piece.cutOnFold ? `, ${text.pattern.onFold}` : ""}`,
      bounds: { x: minX + offset.x, y: minY + offset.y, width: Math.max(...xs) - minX, height: Math.max(...ys) - minY },
      area_cm2: Math.abs(polygonArea(piece.cutLine)) / 100,
      dartCount: piece.darts.length,
      edges: edges.filter((edge) => Number.isFinite(edge.length_mm)),
    };
  });
}
