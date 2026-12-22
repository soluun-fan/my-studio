import type { FabricId } from "@/types/fabric";

/** A fabric drawn from pictures (D-77): its maps under /public, one tile's size on the cloth (mm), the picture's ground colour. */
export type ImageFabric = { folder: string; widthMm: number; heightMm: number; groundHex: string; normalScale: number };

/**
 * Fabrics woven from pictures rather than drawn by the studio: the хантааз brocade (owner's maps, 2026-12-23: base colour, normal,
 * roughness in green, anisotropy direction in red-green and strength in blue). One tile is 20 × 29 cm of cloth; UVs are metres of
 * the flat piece, so the medallions keep their size and are never stretched.
 */
export const IMAGE_FABRICS: Partial<Record<FabricId, ImageFabric>> = {
  brocade: { folder: "/fabrics/brocade", widthMm: 200, heightMm: 290, groundHex: "#da8aaa", normalScale: 0.7 },
};
