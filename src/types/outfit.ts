import type { DrapeRequest } from "./drape";

/**
 * One garment of an outfit worn under the request's own (plan D12): its pattern, fabric (tuned, per piece) and pieces' layers,
 * as for the garment itself. Its place in `DrapeRequest.outfit` is its layer: the first is worn next to the body.
 */
export type OutfitGarment = Pick<DrapeRequest, "spec" | "fabric" | "tuning" | "pieceFabrics" | "pieceContacts" | "construction">;
