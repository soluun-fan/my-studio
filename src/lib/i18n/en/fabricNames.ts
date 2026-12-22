import type { FabricId } from "@/types/fabric";

export const fabricNames = {
  jersey: "Cotton jersey", poplin: "Cotton poplin", linen: "Linen", denim: "Denim", wool: "Wool", silk: "Silk", satin: "Polyester satin",
  ribKnit: "Rib knit", interlock: "Cotton interlock", fleece: "Fleece", mesh: "Sports mesh",
  chiffon: "Chiffon", georgette: "Georgette", organza: "Organza", tulle: "Tulle", charmeuse: "Silk charmeuse", brocade: "Silk brocade",
  suiting: "Wool suiting", denimHeavy: "Heavy denim", corduroy: "Corduroy", velvet: "Velvet",
  suede: "Suede", fauxLeather: "Faux leather",
} satisfies Record<FabricId, string>;
