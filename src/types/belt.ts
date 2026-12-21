import type { FabricId } from "./fabric";

/** The kinds of belt the studio adds ready-made (cloth trims): each a strap of its own fabric, size, stiffness and thickness. */
export type BeltType = "leather" | "suede" | "webbing" | "sash" | "elastic";

/**
 * How a belt type is made: its fabric (`null`: the garment's own, as a sash of the dress fabric), its width and its ease (cm round
 * the waist beyond the waist measurement, for the garment under it), how many times harder it bends than its fabric (CLO's Strengthen, 1 … 20),
 * how thick it is to the cloth round it (mm, 0 … 5) and, for an elastic belt, the share of its length it is stretched to (< 1).
 */
export type BeltMaking = { fabric: FabricId | null; /** Its fabric's colour when none is picked for that fabric yet. */ hex?: string; widthCm: number; easeCm: number; strengthen: number; thicknessMm: number; stretched?: number; /** Holds on to the garment under it by friction (D-63). */ grips?: true };
