import type { CanvasTexture } from "three";

export type FabricId = "jersey" | "poplin" | "linen" | "denim" | "wool" | "silk" | "satin";
export type FabricPreset = {
  texture: "knit" | "plain" | "twill" | "wool" | "satin";
  /** Representative spacing between yarns/loops, in millimetres along each fabric axis. */
  yarnMm: [number, number];
  contrast: number;
  density: number;
  stretch: number;
  shear: number;
  bend: number;
  damping: number;
  maxStretch: number;
  roughness: number;
  sheen: number;
  sheenRoughness: number;
  specular: number;
  bump: number;
};

export type FabricTextures = { height: CanvasTexture | null; color: CanvasTexture | null; roughness: CanvasTexture | null };
