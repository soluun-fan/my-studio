import { describe, expect, it } from "vitest";
import { ADDED_PART_LIMITS } from "@/lib/pattern/addedPartLimits";
import type { FabricId } from "@/types/fabric";
import type { PartEdge } from "@/types/addedPart";
import type { MannequinSettings } from "@/types/garment3d";
import type { GarmentKind, GarmentSpec } from "@/types/pattern";
import { drapedWithParts } from "./drapedWithParts";
import { partGarment } from "./partGarments";

const BODY: MannequinSettings = { kind: "body", gender: "female", display: "full", pose: "relaxed" };
type Ends = Partial<Record<"depth" | "gather" | "flare", "min" | "max">>;
/** A garment with a part dragged as far as its edge allows (`ADDED_PART_LIMITS.on`); a number not named stays plain, or as deep as it goes. */
const dragged = (kind: GarmentKind, on: PartEdge, { depth = "max", gather = "min", flare = "min" }: Ends, style = {}): GarmentSpec => {
  const limits = ADDED_PART_LIMITS.on[on];
  return partGarment(kind, [{ kind: "edge", on, depth: limits.depth[depth], gather: limits.gather[gather], flare: limits.flare[flare] }], style);
};

/** It must stay a garment, whatever it looks like. */
const LIMITS: [string, GarmentSpec, FabricId?][] = [
  ["the fullest, deepest hem on a skirt", dragged("skirt", "hem", { gather: "max", flare: "max" })],
  ["the shallowest, fullest hem ruffle", dragged("tee", "hem", { depth: "min", gather: "max" })],
  // In poplin, as in partsDrape: a jersey dress cut at the waist crosses once in its armhole band with no part at all (a sash dress
  // does too), a known defect of the waist-seamed dress, not of the part.
  ["the widest and deepest flounce at a waist", dragged("dress", "waist", { flare: "max" }), "poplin"],
  ["the fullest waist part", dragged("dress", "waist", { gather: "max", flare: "max" })],
  ["the fullest neckline part", dragged("tee", "neckline", { gather: "max", flare: "max" })],
  ["the deepest ruffle off the shoulders", dragged("dress", "neckline", { gather: "max" }, { neckline: "offShoulder" })],
  ["the fullest sleeve ruffles", dragged("tee", "sleeveHem", { gather: "max" })],
  ["the fullest bell cuffs", dragged("tee", "sleeveHem", { gather: "max", flare: "max" })],
  // D-67: flutter and cap sleeves round a sleeveless dress's armholes; the flat collars lie as a neckline part does.
  ["the deepest, fullest flutter sleeves", dragged("dress", "armhole", { gather: "max", flare: "max" })],
  ["the deepest plain cap sleeves", dragged("dress", "armhole", {})],
  ["the deepest flat collar", dragged("tee", "neckline", {})],
  ["the deepest sailor collar", partGarment("tee", [{ kind: "edge", on: "neckline", depth: ADDED_PART_LIMITS.on.neckline.depth.max, gather: 1, flare: 1, look: "sailorCollar" }])],
  ["the fullest peplum on trousers", dragged("pants", "waist", { gather: "max", flare: "max" })],
];

describe("generated parts at their limits", () => {
  it.each(LIMITS)("%s: does not break the garment", (_, spec, fabric = "jersey") => {
    const { crossings, crossed, stretch, isFinite } = drapedWithParts(spec, fabric, spec.kind === "tee" || spec.kind === "dress" ? undefined : BODY);
    expect(isFinite).toBe(true);
    expect(stretch).toBeLessThan(1.5);
    expect(crossings, JSON.stringify(crossed)).toBe(0);
  }, 1_800_000);
});
