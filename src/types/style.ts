/** A garment's style choices (`StyleOptions`) and the values they take; re-exported by `pattern.ts`. */
export type Fit = "slim" | "regular" | "oversized";
/** Crew and V on tees and dresses; the open necklines (scoop, square, boat: ALD adaptations §3) and off-the-shoulder (D-37) on dresses. */
export type Neckline = "crew" | "vneck" | "scoop" | "square" | "boat" | "offShoulder";
/**
 * A dress's skirt: one piece with the bodice (straight), or sewn on at a waist seam as a half circle (flared), a full circle or
 * gathered (D-39). A skirt's (the garment) shape under its band: as drafted (straight), half or full circle, gathered (D-81).
 */
export type DressSkirt = "straight" | "flared" | "circle" | "gathered";
/** A dress's sleeves (P2.1, D-57): none (bound armholes), short, three-quarter (D-81) or long; the tee's set-in sleeve. */ export type DressSleeve = "none" | "short" | "threeQuarter" | "long";
/** A tee's sleeve (E1): set in at the shoulder, dropped past it, puffed (gathered cap), belled (flared hem) bishop (full, gathered into a cuff) or raglan (to the neck). */ export type SleeveStyle = "setIn" | "dropShoulder" | "puff" | "bell" | "bishop" | "raglan";
/** How a sash is tied round the waist (D-96): tighter or looser than as Uran ties it. */ export type SashFit = "snug" | "loose";
/** A sash's finished width by name (`SASH_WIDTHS_CM`, D-70). */ export type SashWidth = "narrow" | "medium" | "wide";
/** A sash's own surface (D-77): drawn as its piece's print (`withSashLook`). */ export type SashPattern = "plain" | "brocade" | "embroidered" | "striped" | "khee";
/** What is worn at the waist in place of a tied cloth sash (D-77, display): a leather belt, a silver-plated Mongolian belt (мөнгөн бүс, D-91), a cord or a corset belt. */ export type BeltKind = "leather" | "plates" | "cord" | "corset";
/** Where a tied sash or cord is knotted (D-91, display): the wearer's left (the default), right, the centre front or back, or its ends tucked in (no knot). */ export type BeltTie = "left" | "right" | "front" | "back" | "tucked";
export type SeamAllowance = 1 | 1.5;
export type StyleOptions = {
  fit: Fit;
  neckline: Neckline;
  seamAllowance: SeamAllowance;
  /** Dresses and skirts; a straight skirt (as drafted) when missing. */ skirt?: DressSkirt;
  /** Dresses (over a waist seam, D-38) and deels: a tie sash, and how wide it is (narrow when missing). */ hasSash?: boolean; sashWidth?: SashWidth;
  /** Dresses and deels: the sash tied snug or loose (D-96); as Uran ties it when missing. Changes the drape. */ sashFit?: SashFit;
  /** Dresses only: set-in sleeves (D-57); sleeveless when missing, so dresses saved before it draft as they did. */ dressSleeve?: DressSleeve;
  /** Tees only: the sleeve (set in when missing) and rib cuffs on its hem instead of a turned-up hem (E1). */ sleeveStyle?: SleeveStyle; hasCuffs?: boolean;
  /** Tees only: a collar in place of the neckband, and its opening's closure (absent: buttons). */ collar?: import("./collar").Collar; closure?: import("./collar").Closure;
  /** Tees only: the hem's shape (level when missing), and side seams left open above it (D-54). */ hem?: import("./teeHem").HemShape; hasSideSlits?: boolean;
  /** Tees only: a patch pocket on the left chest (D-55). */ hasPocket?: boolean;
  /** Deels only: no knot buttons and loops (a photo showed none); the drafted set (D-74) when missing. */ deelButtons?: "none";
  /** Deels only: how its contrast edging shows (display, D-77): a wide band (the facing turned out, DT9 p.27) or two lines; a thin line when missing. */ deelTrimWidth?: "band" | "double";
  /** Dresses and deels: what is worn at the waist instead of a tied cloth sash (display, D-77); a tied sash when missing. */ beltKind?: BeltKind;
  /** Dresses and deels: where a tied sash or cord is knotted (display, D-91); the wearer's left when missing. */ beltTie?: BeltTie;
  /** Deels only: the цомбон (pointed) cuff of DT11 p.99 sewn on each sleeve end; a plain sleeve end when missing (D-66). */ deelCuff?: "pointed";
  /** Tees and dresses: a zip at centre back, so a woven neck smaller than the head opens over it (P2.2). Set from the fabric by `withHeadOpening`. */ backZip?: boolean;
  /** Jackets only: the casual jacket (D-60) when missing, or the tailored blazer (D-68). */ jacketCut?: "casual" | "blazer";
  /** Trousers only: the leg's line to the hem (D-56); as drafted when missing. */ legShape?: import("./legShape").LegShape;
};
