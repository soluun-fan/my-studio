/** The words a photo reader may use for a sewn-on part Uran generates (`GarmentSpec.addedParts`); what they come to in cm is `readingToParts`' table. */
export const ADDED_PART_VALUES = {
  name: ["ruffle", "tier", "peplum", "flounce", "cape_collar", "bell_cuff", "band", "patch"],
  on: ["neckline", "sleeve_hem", "waist", "hem", "front", "back"],
  depth: ["narrow", "medium", "deep"],
  fullness: ["none", "some", "full"],
  tiers: ["one", "two", "three", "four"],
  confidence: ["high", "medium", "low"],
} as const;
