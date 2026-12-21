import type { GarmentSpec, SleeveStyle } from "@/types/pattern";
import { garmentKind } from "./garmentKind";

/**
 * The sleeve a spec drafts: its own on a tee, set in on a tee without one; other kinds keep their own sleeves (or none). A polo
 * keeps set-in sleeves: its collar and placket are drafted on the set-in neckline, which a raglan carries over the sleeves.
 */
export function sleeveStyleOf(spec: GarmentSpec): SleeveStyle {
  if (garmentKind(spec) !== "tee") return "setIn";
  const sleeve = spec.style.sleeveStyle ?? "setIn";
  return sleeve === "raglan" && spec.style.collar ? "setIn" : sleeve;
}
