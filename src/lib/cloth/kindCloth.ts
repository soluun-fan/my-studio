import type { FabricDye, FabricId } from "@/types/fabric";
import type { GarmentKind } from "@/types/pattern";

/**
 * The cloth a garment is made of when it is chosen or read from a photo, where it has its own (D-76): the хантааз in the silk
 * brocade, plain (the medallions are woven in), in the brocade's own pink.
 */
export const KIND_CLOTH: Partial<Record<GarmentKind, { fabric: FabricId; dye: FabricDye }>> = {
  vest: { fabric: "brocade", dye: { hex: "#da8aaa", print: "plain", printHex: "#b85c84" } },
};
