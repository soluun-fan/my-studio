/**
 * How big a generated part may be cut (cm, cm²), whatever its numbers ask: the drawing room is a sewer's and the solver's, not a
 * drafting source's. TODO(pattern-maker)
 */
export const PART_CUT_LIMITS = {
  /** Widest a panel may lie, so it is cut from 150 cm cloth. */ panelWidth: 140,
  /** Widest a flounce panel may open (radians, about 230°): fuller, its ends would meet on the cloth. */ panelAngle: 4,
  /** Most panels to one ring. */ panels: 8,
  /** Longest free edge round one ring. */ sweep: 600,
  /** Most cloth in one part, and in all a garment's parts together. */ partArea: 20_000, area: 50_000,
} as const;
