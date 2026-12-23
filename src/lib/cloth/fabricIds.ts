import type { FabricId } from "@/types/fabric";

/** Every fabric the studio drapes, in the order of the picker. */
export const FABRIC_IDS = [
  "jersey", "poplin", "linen", "denim", "wool", "silk", "satin",
  "ribKnit", "interlock", "fleece", "mesh", "chiffon", "georgette", "organza", "tulle", "charmeuse",
  "suiting", "denimHeavy", "corduroy", "velvet", "suede", "fauxLeather", "brocade",
] as const satisfies readonly FabricId[];
