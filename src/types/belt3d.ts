/**
 * A belt tied over the garment, as the solver holds it: not cloth that stretches, but a taut band. It takes the shortest way round what is
 * under it (the convex hull a tape takes), at the height of the cloth it ties, and moves only with that cloth.
 */
export type TautBelt = {
  /** Its particles; how far along it each lies (0 … 1, from the back round by the body's left and front); and its height (m) over the belt's middle. */
  points: Uint32Array; along: Float64Array; up: Float64Array; /** How far (m) out from its face each lies: 0 on the belt, more on what it carries (a sash's ends). */ out?: Float64Array;
  /** The belt piece's key. */
  key: string;
  /** How far (m) out from where it would lie it is held, while it is put on (`putSashOnLast`). */
  loose?: number;
  /** The garment's body cloth, and the part of it tied by the belt. */
  under: Uint32Array; tied: Uint32Array;
  /** Half its width (m), and the longest it goes round (m): tied to this, cloth sticking out farther is pressed in. */
  half: number; longest: number;
  /** How far out it lies (m) at each height row and turn, row after row; empty until it is first wrapped. */
  reach: Float64Array;
};
