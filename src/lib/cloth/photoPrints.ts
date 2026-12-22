import type { FabricPrint } from "@/types/fabric";

/** The patterns a photo reader may name (the хээ of D-72 are chosen by hand, never read from a photo). */
export const PHOTO_PRINTS = ["plain", "stripes", "pinstripe", "gingham", "tartan", "dots", "brocade", "meander"] as const satisfies readonly FabricPrint[];
