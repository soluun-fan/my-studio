import type { FabricPrint } from "@/types/fabric";

/** The patterns a cloth can be woven or printed in, in the order of the picker: plain, the woven ones, then the Mongolian хээ (D-72). */
export const FABRIC_PRINTS = ["plain", "stripes", "pinstripe", "gingham", "tartan", "dots", "brocade", "meander", "olzii", "khas", "oroolt", "tumenNaslan"] as const satisfies readonly FabricPrint[];
