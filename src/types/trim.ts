/** How a piece is finished, for drawing it. */
export type ClothTrim = {
  /** For each point of the piece: how far (m) the nearest seam is and how far along the seams that is, then the same for hems. */
  lines: number[];
  /** Edges sewn to nothing, as pairs of points: there the thickness of the cloth shows. */
  freeEdges: number[];
};
