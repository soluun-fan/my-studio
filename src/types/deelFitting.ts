/** A triangle mesh as plain numbers (metres, y up, facing +z), ready for a BufferGeometry. */
export type PlainMesh = { positions: number[]; indices: number[] };

/** One closed ring of points round the body or a limb, all rings of a tube having the same count. */
export type Ring = [number, number, number][];

/**
 * The deel shown worn on the mannequin: a parametric stand-in built from the drafted pattern's widths and the mannequin's
 * own shape, not a cloth simulation. `enger`: the outer front's opening as a line on the cloth.
 */
export type DeelWornMesh = {
  body: PlainMesh;
  sleeves: PlainMesh[];
  cuffs: PlainMesh[];
  collar: PlainMesh | null;
  enger: [number, number, number][];
};
