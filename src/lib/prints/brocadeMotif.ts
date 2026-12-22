/**
 * Our own tone-on-tone brocade (торго with woven flowers, D-72): one repeat of FABRIC_TILE_MM (mm, v down the tile along the grain),
 * a five-petal peony with two leaves and a cloud scroll, as `brocadeShareAt` weaves it and `brocadeTileMarkup` draws it. Every
 * shape wraps round the tile's edges, so the repeat tiles without a break.
 */
export const BROCADE_MOTIF = {
  peony: { x: 22, y: 24, radius: 19 },
  /** Ground-coloured lines inside the flower: between the outer and inner petals and round the heart (mm wide). */
  line: 0.9,
  leaves: [
    { x: 46, y: 6, length: 17, width: 6.5, angle: -0.5 },
    { x: 5, y: 47, length: 14, width: 5.5, angle: 2.1 },
  ],
  /** The cloud: the outline of three overlapping rounds and a curl in the biggest. */
  cloud: { circles: [{ x: 50, y: 47, r: 6.5 }, { x: 57.5, y: 50, r: 4.5 }, { x: 43.5, y: 51, r: 4 }], stroke: 1.3, curl: 2.4 },
} as const;
