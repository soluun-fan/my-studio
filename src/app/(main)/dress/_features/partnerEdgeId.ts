import type { WorkspacePiece } from "@/types/dressWorkspace";

/** The edge sewn to `edgeId`, if it belongs to a seam pair. */
export function partnerEdgeId(pieces: WorkspacePiece[], edgeId: string | null): string | null {
  if (!edgeId) return null;
  for (const piece of pieces) {
    const edge = piece.edges.find((candidate) => candidate.edgeId === edgeId);
    if (edge) return edge.partner?.edgeId ?? null;
  }
  return null;
}
