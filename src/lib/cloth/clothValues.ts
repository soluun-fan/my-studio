import type { ClothField } from "@/types/fabric";

/**
 * What a garment photo is read for about its cloth (plan E4, Image2Garment's lesson: properties are read more reliably than a
 * fabric's name). The studio's own table (`CLOTH_PROFILES`) turns the answers into one of its fabrics; the AI never names physics.
 * Weight runs sheer (see-through: chiffon, organza, tulle) to heavy (jeans, fleece, coating); surface is what the eye
 * catches first close up.
 */
export const CLOTH_VALUES = {
  clothKind: ["knit", "woven", "net", "leather"],
  clothWeight: ["sheer", "light", "medium", "heavy"],
  clothDrape: ["stiff", "soft", "fluid"],
  clothSheen: ["matt", "soft", "glossy"],
  clothStretch: ["none", "some", "high"],
  clothSurface: ["smooth", "ribbed", "twill", "slubby", "fuzzy", "pile", "corded", "crepe", "open"],
} as const satisfies Record<ClothField, readonly string[]>;
