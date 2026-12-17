/**
 * The parts the video adds to the sleeveless top, as the user draws them on the 2D sheet (cm, sheet coordinates, below the
 * halves), and the ids the studio gives them in the order they are made: drawn pieces count on from the top's four halves
 * (free-1 … free-4), and Symmetric pattern's mirror takes the next id.
 */
export const VIDEO_PARTS = {
  /** Left underarm, cap peak, right underarm, right cuff end, left cuff end: s0/s1 cap, s2 right underarm, s3 cuff edge (36 cm), s4 left underarm. */
  sleeve: { id: "free-5", mirror: "free-6", corners: [{ x: 10, y: 103 }, { x: 32, y: 95 }, { x: 54, y: 103 }, { x: 50, y: 123 }, { x: 14, y: 123 }] },
  /** A 44 × 6 cm stand: s0 top, s1 right end, s2 neck edge (right to left), s3 left end. */
  collar: { id: "free-7", corners: [{ x: 10, y: 135 }, { x: 54, y: 135 }, { x: 54, y: 141 }, { x: 10, y: 141 }] },
  /** A 24 × 6 cm cuff, narrower than the sleeve's 36 cm hem: s0 top (left to right), s1 right end, s2 bottom, s3 left end. */
  cuff: { id: "free-8", mirror: "free-9", corners: [{ x: 10, y: 150 }, { x: 34, y: 150 }, { x: 34, y: 156 }, { x: 10, y: 156 }] },
  /** A 100 × 4 cm belt. */
  belt: { id: "free-10", corners: [{ x: 10, y: 166 }, { x: 110, y: 166 }, { x: 110, y: 170 }, { x: 10, y: 170 }] },
} as const;
