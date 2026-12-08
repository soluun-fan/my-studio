import type { FabricPrint } from "@/types/fabric";

/** The patterns a cloth can be woven or printed in, in the order of the picker. */
export const FABRIC_PRINTS = ["plain", "stripes", "pinstripe", "gingham", "tartan", "dots", "meander"] as const satisfies readonly FabricPrint[];
