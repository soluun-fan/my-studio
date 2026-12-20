import type { SeamFit } from "./sewing";

/** What a drafted seam joins, for its name in the seam list (C4/C5): the words come from the dictionary, never from edge names. */
export type SeamName = "shoulder" | "side" | "armhole" | "raglan" | "underarm" | "inseam" | "crotch" | "neckband" | "armholeBand" | "waistband" | "cuff" | "bandJoin" | "other";

/** Where on the garment a seam lies, beside its name: left or right, front or back, and which band a band's own join closes. */
export type SeamPlace = { side: "left" | "right" | null; part: "front" | "back" | null; band: "neckband" | "armholeBand" | "waistband" | "cuff" | null };

/**
 * One seam as the seam list shows it (C4): the drafted rows that make it (a sleeve cap is sewn in four parts, `ids`), both sides'
 * lengths summed (cm), what the draft meant it to be (`fit`), and the most any part is now off from that (`off`, cm).
 */
export type SeamGroup = { key: string; name: SeamName; place: SeamPlace; ids: string[]; a: number; b: number; fit: SeamFit; off: number };
