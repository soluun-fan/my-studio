/** What a photo shows worn below the top it was read for (coverage audit item 1): trousers, jeans, a skirt or shorts. */
export type LowerKind = "trousers" | "jeans" | "skirt" | "shorts";
/** How close it sits: close to the leg, straight, or wide (wide legs, a full skirt). */
export type LowerFit = "slim" | "regular" | "wide";

/**
 * The garment worn below a top, as a photo showed it: its kind, fit and named length (short / medium / long, as `lengthClass`),
 * and its colour measured from the photo's pixels (`hex`, #rrggbb) when the clothes mask allowed it.
 */
export type PhotoLower = { kind: LowerKind; fit: LowerFit; length: "short" | "medium" | "long"; hex?: string };
