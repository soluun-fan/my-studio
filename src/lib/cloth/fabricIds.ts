import type { FabricId } from "@/types/fabric";

/** Every fabric the studio drapes, in the order of the picker. */
export const FABRIC_IDS = ["jersey", "poplin", "linen", "denim", "wool", "silk", "satin"] as const satisfies readonly FabricId[];
