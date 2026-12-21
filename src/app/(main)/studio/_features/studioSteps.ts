/** The guided studio's four steps, in order: from a style to a printed pattern. */
export const STUDIO_STEPS = ["style", "size", "fabric", "print"] as const;
export type StudioStep = (typeof STUDIO_STEPS)[number];
