import type { GarmentPiece, PieceEdge } from "@/types/garment";

/** A cut piece's edge by name; the pieces a part is sewn to always have the edges its ring names. */
export function edgeOfPiece(piece: Pick<GarmentPiece, "key" | "edges">, name: string): PieceEdge {
  const edge = piece.edges.find((one) => one.name === name);
  if (!edge) throw new Error(`No edge ${piece.key}/${name}`);
  return edge;
}
