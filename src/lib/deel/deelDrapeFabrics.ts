import type { FabricId } from "@/types/fabric";

/**
 * The cloths a deel is draped in for now (plan P1, owner 2026-12-21: offer deel 3D only for the cloths that pass the crossing
 * check). They settle with no cloth through cloth on the woman's dress form (`tests/drape/deelDrape.test.ts`) and whole body. Silk (44
 * crossings) and satin (123) joined on 2026-12-22 at 0 on both, once the deel was sewn on raised arms and its sash went round the body.
 */
export const DEEL_DRAPE_FABRICS: readonly FabricId[] = ["jersey", "poplin", "linen", "denim", "wool", "silk", "satin"];
