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
  /** XPBD compliances (m/N-like solver units): along the grain, on the bias, and across two edges (bending). */
  stretch: number;
  shear: number;
  bend: number;
  damping: number;
  maxStretch: number;
  roughness: number;
  sheen: number;
  sheenRoughness: number;
  specular: number;
  /** Highlight stretched along the yarns (satin floats, silk filament); 0 = none. */
  anisotropy: number;
  bump: number;
};

export type FabricTextures = { height: CanvasTexture | null; color: CanvasTexture | null; roughness: CanvasTexture | null };
