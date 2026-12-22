import type { FabricPrint } from "@/types/fabric";

/** The patterns a photo reader may name (the хээ of D-72 are chosen by hand, never read from a photo; "meander" stands for any geometric pattern, "photo" for one only the photo itself can show, D-78). */
export const PHOTO_PRINTS = ["plain", "stripes", "pinstripe", "gingham", "tartan", "dots", "brocade", "floral", "paisley", "roundel", "cloud", "photo", "meander"] as const satisfies readonly FabricPrint[];
