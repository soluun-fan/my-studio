import type { FabricId } from "@/types/fabric";

/**
 * The cloths a deel is draped in for now (plan P1, owner 2026-12-21: offer deel 3D only for the cloths that pass the crossing
 * check). Measured 2026-12-21 on the woman's dress form and whole body (`tests/drape/deelDrape.test.ts`): these settle with no cloth
 * through cloth on both; silk (44 crossings) and satin (123) still cross on the form. The owner may change the list.
 */
export const DEEL_DRAPE_FABRICS: readonly FabricId[] = ["jersey", "poplin", "linen", "denim", "wool"];
