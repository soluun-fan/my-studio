import type { BodyTape } from "@/lib/body/measureBody";
import type { BodyModel } from "@/types/body";
import type { MannequinGender } from "@/types/garment3d";

/**
 * The body models read so far, by gender, with their tape-measure regions. The server fills it from disk (`loadBodyModel`); a
 * browser worker fills it from the public file it fetched (`keepBodyModel`), so the mannequin is built the same way in both.
 */
export const bodyModelStore = new Map<MannequinGender, { model: BodyModel; tape: BodyTape }>();
