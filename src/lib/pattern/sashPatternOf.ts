import type { GarmentSpec } from "@/types/pattern";
import type { SashPattern } from "@/types/style";

/** A sash's own surface as the studio names it (D-77), read back from its piece's print (`withSashLook`). */
export function sashPatternOf(spec: GarmentSpec): SashPattern {
  const print = spec.prints?.pieces?.sash?.print;
  return print === "stripes" ? "striped" : print === "brocade" ? "brocade" : print === "oroolt" ? "embroidered" : print === "meander" ? "khee" : "plain";
}
