/** A taut tape round a slice of cloth or body: its path round the outside (x, z in metres, at one height) and its length (m). */
export type TapeLoop = { points: [number, number][]; girth: number };

/** A girth tape put on in the 3D window: the height clicked, and the tape round the garment and round the body there. */
export type GirthTape = { y: number; garment: TapeLoop | null; body: TapeLoop | null };

/** A straight length between two points clicked on the cloth (x, y, z in metres). */
export type LengthTape = { from: [number, number, number]; to: [number, number, number] };

/** Where a click in the 3D window met the garment or the avatar. */
export type TapeHit = { point: [number, number, number]; isCloth: boolean; isShift: boolean };

/** The 3D tape measure as the window uses it: on or off, its tapes, and what a click adds. */
export type TapeMeasure = {
  isOn: boolean;
  isAvailable: boolean;
  toggle: () => void;
  girths: GirthTape[];
  lengths: LengthTape[];
  /** The first end of a length waiting for its second. */
  lengthStart: [number, number, number] | null;
  place: (hit: TapeHit) => void;
};
