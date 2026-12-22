/** The words a photo reader may use for a sewn-on part Uran generates (`GarmentSpec.addedParts`); what they come to in cm is `readingToParts`' table. */
export const ADDED_PART_VALUES = {
  name: ["ruffle", "tier", "peplum", "flounce", "cape_collar", "bell_cuff", "band", "patch", "frill", "peter_pan_collar", "sailor_collar", "flutter_sleeve", "cap_sleeve",
    // D-71: ornaments.
    "binding", "knot_buttons", "bow", "ribbon_tie", "round_patch", "diamond_patch"],
  on: ["neckline", "armhole", "sleeve_hem", "waist", "hem", "front", "back", "opening", "collar_edge"],
  depth: ["narrow", "medium", "deep"],
  fullness: ["none", "some", "full"],
  tiers: ["one", "two", "three", "four"],
  confidence: ["high", "medium", "low"],
} as const;
