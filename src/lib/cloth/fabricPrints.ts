import type { FabricPrint } from "@/types/fabric";

/** The patterns a cloth can be woven or printed in, in the order of the picker: plain, the woven ones, the figured ones drawn at their real size (D-77; "photo" is a tile cut from a photo, offered only with one), then the Mongolian хээ (D-72). */
export const FABRIC_PRINTS = ["plain", "stripes", "pinstripe", "gingham", "tartan", "dots", "brocade", "floral", "paisley", "roundel", "cloud", "photo", "meander", "olzii", "khas", "oroolt", "tumenNaslan"] as const satisfies readonly FabricPrint[];
