import type { UnderKind } from "@/types/drape";
import type { FabricId } from "@/types/fabric";

/** The cloth and colour of what the 3D preview puts under a top: indigo denim trousers, a black wool skirt. */
export const UNDER_GARMENTS: Record<UnderKind, { fabric: FabricId; hex: string }> = {
  pants: { fabric: "denim", hex: "#2f4a72" },
  skirt: { fabric: "wool", hex: "#232323" },
};
