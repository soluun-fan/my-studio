/** The High-quality render dialog's choices (I1): how big the still is, whether its background is left clear, and how it is lit. */
export type StillSize = "2k" | "4k";
export type StillLight = "studio" | "soft" | "dramatic";
export type StillSettings = { size: StillSize; isTransparent: boolean; light: StillLight };
