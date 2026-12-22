import type { ClothProfile, FabricId } from "@/types/fabric";

/** A profile written short: kind, weights, drapes, sheens, stretches, surfaces (each list the values a photo may show). */
const profile = (kind: string, weight: string[], drape: string[], sheen: string[], stretch: string[], surface: string[]): ClothProfile => ({
  clothKind: [kind], clothWeight: weight, clothDrape: drape, clothSheen: sheen, clothStretch: stretch, clothSurface: surface,
});

/**
 * How each of the studio's fabrics looks in a photo, in the reader's words (`CLOTH_VALUES`), from its preset: knit or woven
 * from `construction`, weight from gsm (sheer < 50, light < 150, medium < 260, heavy above), drape from bending length and
 * shear, sheen from specular, stretch from the lock-up limits across the grain, surface from the weave. Where a fabric may
 * fairly be seen two ways (jersey light or medium) both are listed. `fabricFromCloth` picks the profile that agrees most.
 * Interlock looks just like jersey in a photo, so a photo never picks it (the everyday jersey wins the tie); satin is listed
 * medium and charmeuse light, the one way a photo tells the two glossy wovens apart.
 */
export const CLOTH_PROFILES: Record<FabricId, ClothProfile> = {
  jersey: profile("knit", ["light", "medium"], ["soft", "fluid"], ["matt"], ["some", "high"], ["smooth"]),
  poplin: profile("woven", ["light"], ["stiff"], ["matt", "soft"], ["none"], ["smooth"]),
  linen: profile("woven", ["light", "medium"], ["stiff"], ["matt"], ["none"], ["slubby"]),
  denim: profile("woven", ["medium"], ["stiff"], ["matt"], ["none", "some"], ["twill"]),
  wool: profile("woven", ["medium", "heavy"], ["soft"], ["matt"], ["none"], ["fuzzy"]),
  silk: profile("woven", ["light"], ["fluid"], ["soft"], ["none"], ["smooth", "crepe"]),
  satin: profile("woven", ["medium"], ["fluid"], ["glossy"], ["none"], ["smooth"]),
  ribKnit: profile("knit", ["light", "medium"], ["soft"], ["matt"], ["high"], ["ribbed"]),
  interlock: profile("knit", ["medium"], ["soft"], ["matt"], ["some"], ["smooth"]),
  fleece: profile("knit", ["heavy"], ["soft"], ["matt"], ["some"], ["fuzzy"]),
  mesh: profile("knit", ["light"], ["soft"], ["matt", "soft"], ["some"], ["open"]),
  chiffon: profile("woven", ["sheer"], ["fluid"], ["matt", "soft"], ["none"], ["smooth"]),
  georgette: profile("woven", ["sheer", "light"], ["fluid"], ["matt"], ["none"], ["crepe"]),
  organza: profile("woven", ["sheer"], ["stiff"], ["soft", "glossy"], ["none"], ["smooth"]),
  tulle: profile("net", ["sheer"], ["stiff", "soft"], ["matt"], ["some"], ["open"]),
  charmeuse: profile("woven", ["light"], ["fluid"], ["glossy"], ["none"], ["smooth"]),
  suiting: profile("woven", ["medium"], ["soft", "stiff"], ["soft"], ["none"], ["twill", "smooth"]),
  denimHeavy: profile("woven", ["heavy"], ["stiff"], ["matt"], ["none"], ["twill"]),
  corduroy: profile("woven", ["medium", "heavy"], ["stiff"], ["matt", "soft"], ["none"], ["corded"]),
  velvet: profile("woven", ["medium", "heavy"], ["soft", "fluid"], ["soft"], ["none"], ["pile"]),
  suede: profile("leather", ["heavy"], ["soft", "stiff"], ["matt"], ["none"], ["fuzzy", "pile"]),
  fauxLeather: profile("leather", ["medium", "heavy"], ["stiff"], ["soft", "glossy"], ["none"], ["smooth"]),
  // The хантааз cloth (D-76): satin's profile, so a photo never picks it over satin (ties go first in the picker); a vest wears it.
  brocade: profile("woven", ["medium"], ["fluid"], ["glossy"], ["none"], ["smooth"]),
};
