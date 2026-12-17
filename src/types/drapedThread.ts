import type { SeamKind } from "./sewing";

/**
 * One sewing thread to draw (C3): point `a` sewn to point `b`, each as [part index in `DrapedGarment.parts`, vertex index in that
 * part]. `seam`: the drafted seam's `draftSeamId` or the user seam's id; `kind` the user seam's type when set.
 */
export type DrapedThread = { seam: string; kind?: SeamKind; a: [part: number, point: number]; b: [part: number, point: number] };
