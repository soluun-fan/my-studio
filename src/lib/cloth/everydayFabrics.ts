import type { FabricId } from "@/types/fabric";

/**
 * The studio's first seven cloths, the everyday ones: what a photo reading chooses between (its prompt describes each) and what
 * the server drapes ahead for a visitor. The rest of the library is picked by hand.
 */
export const EVERYDAY_FABRICS = ["jersey", "poplin", "linen", "denim", "wool", "silk", "satin"] as const satisfies readonly FabricId[];
