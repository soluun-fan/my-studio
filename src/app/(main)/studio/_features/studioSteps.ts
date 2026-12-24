/** The studio's five steps, in order (owner, 2026-12-24, D-103): style, size, the pattern, trying it sewn, printing it. */
export const STUDIO_STEPS = ["style", "size", "pattern", "sew", "print"] as const;
export type StudioStep = (typeof STUDIO_STEPS)[number];
