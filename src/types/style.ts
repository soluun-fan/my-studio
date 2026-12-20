/** A garment's style choices (`StyleOptions`) and the values they take; re-exported by `pattern.ts`. */
export type Fit = "slim" | "regular" | "oversized";
/** Crew and V on tees and dresses; the open necklines (scoop, square, boat: ALD adaptations §3) and off-the-shoulder (D-37) on dresses. */
export type Neckline = "crew" | "vneck" | "scoop" | "square" | "boat" | "offShoulder";
/** A dress's skirt: one piece with the bodice (straight), or sewn on at a waist seam as a half circle (flared) or gathered (D-39). */ export type DressSkirt = "straight" | "flared" | "gathered";
/** A dress's sleeves (P2.1, D-57): none (bound armholes), short or long; the tee's set-in sleeve. */ export type DressSleeve = "none" | "short" | "long";
/** A tee's sleeve (E1): set in at the shoulder, dropped past it, puffed (gathered cap) or belled (flared hem). */ export type SleeveStyle = "setIn" | "dropShoulder" | "puff" | "bell";
export type SeamAllowance = 1 | 1.5;
export type StyleOptions = {
  fit: Fit;
  neckline: Neckline;
  seamAllowance: SeamAllowance;
  /** Dresses only; a straight skirt when missing. */ skirt?: DressSkirt;
  /** Dresses only: a tie sash over a waist seam (D-38). */ hasSash?: boolean;
  /** Dresses only: set-in sleeves (D-57); sleeveless when missing, so dresses saved before it draft as they did. */ dressSleeve?: DressSleeve;
  /** Tees only; set in when missing, so designs saved before it existed draft as they did. */ sleeveStyle?: SleeveStyle;
  /** Tees only: a collar in place of the neckband, and its opening's closure (absent: buttons). */ collar?: import("./collar").Collar; closure?: import("./collar").Closure;
  /** Tees only: the hem's shape (level when missing), and side seams left open above it (D-54). */ hem?: import("./teeHem").HemShape; hasSideSlits?: boolean;
  /** Tees only: a patch pocket on the left chest (D-55). */ hasPocket?: boolean;
};
