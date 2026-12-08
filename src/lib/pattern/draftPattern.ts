import type { DraftedPattern, GarmentSpec } from "@/types/pattern";
import { draftDressPattern } from "./draftDressPattern";
import { draftPantsPattern } from "./draftPantsPattern";
import { draftSkirtPattern } from "./draftSkirtPattern";
import { draftTeePattern } from "./draftTeePattern";
import { garmentKind } from "./garmentKind";

/** Drafts and lays out every piece of the spec's garment (cm). */
export function draftPattern(spec: GarmentSpec): DraftedPattern {
  switch (garmentKind(spec)) {
    case "dress":
      return draftDressPattern(spec);
    case "skirt":
      return draftSkirtPattern(spec);
    case "pants":
      return draftPantsPattern(spec);
    default:
      return draftTeePattern(spec);
  }
}
