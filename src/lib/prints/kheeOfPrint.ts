import type { FabricPrint } from "@/types/fabric";
import type { KheeId } from "@/types/prints";

/** The хээ a print is made of (the meander is the алхан хээ), or null for the woven prints. */
export function kheeOfPrint(print: FabricPrint): KheeId | null {
  switch (print) {
    case "meander": return "alkhan";
    case "olzii": case "khas": case "oroolt": case "tumenNaslan": return print;
    default: return null;
  }
}
