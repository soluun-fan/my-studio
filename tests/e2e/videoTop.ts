/**
 * The sleeveless top of video step 2, as the user draws it on the 2D sheet (cm, sheet coordinates): the half front and half
 * back of `tests/garment/videoTop.ts` with straight edges, clicked corner by corner, so edge n runs from corner n to n + 1.
 */
const at = (dx: number, dy: number, corners: number[][]) => corners.map(([x, y]) => ({ x: x + dx, y: y + dy }));

/** Centre-front neck, shoulder at the neck, shoulder point, armpit, side at the hem, centre-front hem. */
export const FRONT_HALF = at(10, 10, [[0, 9], [9, 0], [20, 4], [25, 24], [27, 65], [0, 65]]);
/** Centre-back neck, centre-back hem, side at the hem, armpit, shoulder point, shoulder at the neck. */
export const BACK_HALF = at(45, -60, [[27, 77], [27, 140], [0, 140], [2, 99], [7, 79], [18, 75]]);

/**
 * The seams the user sews with Segment sewing, as [piece, edge, which end it starts at] pairs: shoulders and sides on the drawn
 * halves (their mirrors get them through Symmetric pattern's linked sewing), and the centre front and back to the mirrors.
 * Every seam starts at its top: neck to shoulder point, armpit to hem.
 */
export const VIDEO_SEAMS = [
  { name: "shoulder", a: { piece: "front", edge: 1, from: 0 }, b: { piece: "back", edge: 4, from: 1 } },
  { name: "side", a: { piece: "front", edge: 3, from: 0 }, b: { piece: "back", edge: 2, from: 1 } },
  { name: "centre front", a: { piece: "front", edge: 5, from: 1 }, b: { piece: "frontMirror", edge: 5, from: 1 } },
  { name: "centre back", a: { piece: "back", edge: 0, from: 0 }, b: { piece: "backMirror", edge: 0, from: 0 } },
] as const;
