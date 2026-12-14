import type { MeshPhysicalMaterialParameters } from "three";
import type { MannequinLook } from "@/types/garment3d";

type Finish = { skin: MeshPhysicalMaterialParameters; hair: MeshPhysicalMaterialParameters; eye: MeshPhysicalMaterialParameters };

const alike = (material: MeshPhysicalMaterialParameters): Finish => ({ skin: material, hair: material, eye: material });

/**
 * What each look of a body is made of. Neutral (black, white or metal) but for the natural one, so the eye goes to the garment and every
 * dye shows true beside it. Gloss black is a showroom mannequin's lacquer: its shape shows only in what it mirrors (`useStudioReflection`).
 */
export const MANNEQUIN_FINISHES: Record<MannequinLook, Finish> = {
  gloss: alike({ color: "#0b0b0d", roughness: 0.22, clearcoat: 1, clearcoatRoughness: 0.05 }),
  shop: alike({ color: "#ece9e4", roughness: 0.38, clearcoat: 0.6, clearcoatRoughness: 0.18 }),
  sculpted: alike({ color: "#e9e7e4", roughness: 0.52 }),
  chrome: alike({ color: "#d3d6db", metalness: 1, roughness: 0.16 }),
  natural: {
    skin: { color: "#c99a78", roughness: 0.56, sheen: 0.35, sheenRoughness: 0.5, sheenColor: "#d8705a" },
    hair: { color: "#1d1512", roughness: 0.42, sheen: 0.4, sheenRoughness: 0.35, sheenColor: "#6b4a38" },
    eye: { color: "#ffffff", roughness: 0.12, clearcoat: 1, clearcoatRoughness: 0.04 },
  },
};
