import type { CanvasTexture } from "three";

export type FabricId = "jersey" | "poplin" | "linen" | "denim" | "wool" | "silk" | "satin";

/** Surface structure drawn into the fabric textures ("rib" is the 1×1 rib knit of the neckband). */
export type FabricWeave = "knit" | "rib" | "poplin" | "linen" | "twill" | "flannel" | "silk" | "satin";

/**
 * One point of the cloth surface: yarn height (0 valley … 1 crest), brightness of the dyed yarn (×), how much
 * undyed weft shows instead (0 … 1, denim), and a roughness factor (×, multiplies the preset's roughness).
 */
export type FabricSurface = { height: number; tone: number; weft: number; rough: number };

export type FabricPreset = {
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
  /** Legacy XPBD bending compliance, ∝ 1 / (weight × bending length³). */
  bend: number;
  /** Air drag and internal friction (1/s). */
  damping: number;
  roughness: number;
  sheen: number;
  sheenRoughness: number;
  specular: number;
  /** Highlight stretched along the yarns (satin floats, silk filament); 0 = none. */
  anisotropy: number;
  bump: number;
};

export type FabricTextures = { height: CanvasTexture | null; color: CanvasTexture | null; roughness: CanvasTexture | null };
