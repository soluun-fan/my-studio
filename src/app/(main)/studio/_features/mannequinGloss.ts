import type { MeshPhysicalMaterialParameters } from "three";

/**
 * What a body is made of: a showroom mannequin's black lacquer, so the eye goes to the garment and every dye shows true beside it.
 * Its shape shows only in what it mirrors (`useStudioReflection`).
 */
export const MANNEQUIN_GLOSS: MeshPhysicalMaterialParameters = { color: "#0b0b0d", roughness: 0.22, clearcoat: 1, clearcoatRoughness: 0.05 };
