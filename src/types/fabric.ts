import type { Texture } from "three";

export type FabricId =
  | "jersey" | "poplin" | "linen" | "denim" | "wool" | "silk" | "satin"
  | "ribKnit" | "interlock" | "fleece" | "mesh" | "chiffon" | "georgette" | "organza" | "tulle" | "charmeuse"
  | "suiting" | "denimHeavy" | "corduroy" | "velvet" | "suede" | "fauxLeather" | "brocade";

/** How a cloth is made: knitted loops (stretch), woven yarns, an open net or lace, or a sheet that is neither (coated, bonded). */
export type FabricConstruction = "knit" | "woven" | "net" | "nonwoven";

/** A cloth's pattern in its second colour. "brocade" is woven tone-on-tone (торго with flowers), seen by its sheen; "meander" is the Mongolian alkhan khee (hammer ornament); the last four are хээ too (D-72). */
export type FabricPrint = "plain" | "stripes" | "pinstripe" | "gingham" | "tartan" | "dots" | "brocade" | "floral" | "paisley" | "roundel" | "cloud" | "photo" | "meander" | "olzii" | "khas" | "oroolt" | "tumenNaslan";

/** A cloth's colours: its dye, its pattern and the pattern's colour (#rrggbb). */
export type FabricDye = { hex: string; print: FabricPrint; printHex: string };

/** Surface structure drawn into the fabric textures ("rib" is the 1×1 rib knit of the neckband). */
export type FabricWeave = "knit" | "rib" | "poplin" | "linen" | "twill" | "flannel" | "silk" | "satin" | "crepe" | "leather" | "suede" | "corduroy" | "velvet" | "net" | "mesh";

/**
 * One point of the cloth surface: yarn height (0 valley … 1 crest), brightness of the dyed yarn (×), how much
 * undyed weft shows instead (0 … 1, denim), a roughness factor (×, multiplies the preset's roughness), and how open the cloth is
 * there (0 yarn … 1 a hole in a net; absent: closed).
 */
export type FabricSurface = { height: number; tone: number; weft: number; rough: number; open?: number };

export type FabricPreset = {
  construction: FabricConstruction;
  weave: FabricWeave;
  /** Fabric weight, g/m². */
  gsm: number;
  /** Peirce cantilever bending length (cm): how far a strip overhangs before drooping; stiffer cloth, longer. */
  bendingLengthCm: number;
  /**
   * In-plane stiffness (N/m: force per metre of width per unit strain) across the grain (weft, knit courses), along
   * it (warp, knit wales), and in shear (per radian of shear angle). Cloth shears far more easily than it stretches.
   */
  weftStiffness: number;
  warpStiffness: number;
  shearStiffness: number;
  /** Lock-up stretch along each grain (×): knits run soft up to it, wovens barely give before the yarns go straight. */
  weftLimit: number;
  warpLimit: number;
  /** Air drag and internal friction (1/s). */
  damping: number;
  /**
   * Friction on the smooth form (Coulomb μ, plan J4): `friction` holds cloth still (static), `kineticFriction` slows it once it
   * slides. Skin (the arms, a body) grips in the same proportion harder. Absent: 0.35 both, the solver's long-standing value.
   */
  friction?: number; kineticFriction?: number;
  /** Share of its bending stiffness a fold keeps once it has buckled (J3, CLO's Buckling Ratio; 0.05 … 1); absent: never buckles. */
  bucklingRatio?: number;
  roughness: number;
  sheen: number;
  sheenRoughness: number;
  specular: number;
  /** Highlight stretched along the yarns (satin floats, silk filament); 0 = none. */
  anisotropy: number;
  bump: number;
};

/** A fabric's maps as RGBA pixels, FABRIC_TEXTURE_PX square. */
export type FabricPixels = Record<"color" | "height" | "roughness", Uint8ClampedArray<ArrayBuffer>>;

/** Each map of a fabric with all its smaller versions (mip levels), largest first. */
export type FabricMipmaps = Record<keyof FabricPixels, Uint8ClampedArray<ArrayBuffer>[]>;

/** A fabric's maps ready to render, and the weave, dye and fabric they show (null: no fabric of the library, the rib bands). */
export type FabricTextures = Record<"color" | "height" | "roughness", Texture> & { weave: FabricWeave; hex: string; fabric: FabricId | null;
  /** A fabric woven from pictures (`IMAGE_FABRICS`): its normal and anisotropy maps (the height map is then unused) and its dye over the picture's ground. */
  normal?: Texture; anisotropy?: Texture; tint?: readonly [number, number, number] };

/**
 * How a garment read from a photo is made up: its fabric, and its colours where they could be seen (null: the fabric's own), and a
 * second colour seen on part of it (`accent`, for the pieces `accentPieces` names).
 */
/** A garment's look read from a photo; `tuning` nudges the fabric's weight and hang where the photo showed them clearly (plan E4). */
export type PhotoLook = { fabric: FabricId; fabricHex: string | null; print: FabricPrint; printHex: string | null; accent?: PhotoAccent; tuning?: PhotoTuning };

/** The physical properties a photo may set: weight and bending length only. */
export type PhotoTuning = Pick<FabricTuning, "gsm" | "bendingLengthCm">;

/** Where a second colour sits on a garment in a photo: round the neck, on the sleeves, round the waist, or a panel of the body. */
export type AccentPlace = "neck" | "sleeves" | "waist" | "body";

/** A second cloth colour seen in a photo (a contrast neckband, sleeves, a waist band) and where it sits. */
export type PhotoAccent = { hex: string; at: AccentPlace };

/**
 * A garment's colours measured in a photo: the whole cloth (`plain`), and for a print its ground and the figure on it; whether its
 * pixels show a print (`isPrinted`), and a second colour that is not a print (`accent`).
 */
export type PhotoColours = { plain: string; ground: string; figure: string; isPrinted: boolean; accent: PhotoAccent | null };

/** The physical properties the Property Editor changes (CLO's fabric physical properties): weight, bending, stretch, shear, damping. */
export type FabricPhysics = Pick<FabricPreset, "gsm" | "bendingLengthCm" | "weftStiffness" | "warpStiffness" | "shearStiffness" | "damping">;

/** A fabric's own physical properties where they differ from its preset. */
export type FabricTuning = Partial<FabricPhysics & Pick<FabricPreset, "friction" | "kineticFriction" | "bucklingRatio">>;

/**
 * How a fabric looks, apart from how it hangs (render only, as CLO's texture and material settings): its relief (× the preset's
 * bump, the strength of the yarn surface's shading), sheen and roughness (0–1), and the texture's scale (× real yarn size).
 */
export type FabricLook = { relief: number; sheen: number; roughness: number; scale: number };

/**
 * A picture uploaded for a fabric (plan F2, CLO's texture): drawn as the cloth's colour, repeating every `widthMm` across (its height
 * in proportion), and its light and dark as the cloth's relief when `hasRelief` (else the weave's relief stays). `image`: a data URL.
 */
export type FabricUpload = { image: string; widthMm: number; hasRelief: boolean };

/** Each fabric's look where it differs from its preset, with a picture uploaded for it. */
export type FabricLooks = Partial<Record<FabricId, Partial<FabricLook> & { upload?: FabricUpload }>>;

/** A cloth property a photo is read for (plan E4), with the values it may take (`CLOTH_VALUES`). */
export type ClothField = "clothKind" | "clothWeight" | "clothDrape" | "clothSheen" | "clothStretch" | "clothSurface";

/** How a fabric looks and handles, field by field: every value a photo of it may fairly be read as (`CLOTH_PROFILES`). */
export type ClothProfile = Record<ClothField, readonly string[]>;
