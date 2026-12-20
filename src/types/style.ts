import type { Collar } from "./collar";

export type Fit = "slim" | "regular" | "oversized";
/** Crew and V on tees and dresses; the open necklines (scoop, square, boat: ALD adaptations §3) and off-the-shoulder (D-37) on dresses. */
export type Neckline = "crew" | "vneck" | "scoop" | "square" | "boat" | "offShoulder";
/** A dress's skirt: one piece with the bodice (straight), or sewn on at a waist seam as a half circle (flared) or gathered (D-39). */
export type DressSkirt = "straight" | "flared" | "gathered";
/** A tee's sleeve (E1): set in at the shoulder, dropped past it, puffed (gathered cap) or belled (flared hem). */
export type SleeveStyle = "setIn" | "dropShoulder" | "puff" | "bell";
/** A tee's hem line (photo plan E1, D-52): level, curved up at the sides (shirttail), or shorter in front than at the back (high-low). */
export type HemShape = "straight" | "shirttail" | "highLow";
export type SeamAllowance = 1 | 1.5;
export type StyleOptions = {
  fit: Fit;
  neckline: Neckline;
  seamAllowance: SeamAllowance;
  /** Dresses only; a straight skirt when missing. */
  skirt?: DressSkirt;
  /** Dresses only: a tie sash over a waist seam (D-38). */
  hasSash?: boolean;
  /** Tees only; set in when missing, so designs saved before it existed draft as they did. */
  sleeveStyle?: SleeveStyle;
  /** Tees only: a collar in place of the rib neckband; absent = the neckband. */
  collar?: Collar;
  /** Tees only: the hem's shape; level when missing (D-52). */
  hem?: HemShape;
  /** Tees only: the side seams left open above the hem (D-52). */
  hasSideSlits?: boolean;
};
