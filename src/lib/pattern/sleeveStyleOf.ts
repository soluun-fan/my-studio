import type { GarmentSpec, SleeveStyle } from "@/types/pattern";
import { garmentKind } from "./garmentKind";

/** The sleeve a spec drafts: its own on a tee, set in on a tee without one; other kinds keep their own sleeves (or none). */
export function sleeveStyleOf(spec: GarmentSpec): SleeveStyle {
  return garmentKind(spec) === "tee" ? (spec.style.sleeveStyle ?? "setIn") : "setIn";
}
