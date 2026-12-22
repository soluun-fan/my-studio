import type { DrapeRequest } from "./drape";

/**
 * One garment of an outfit worn with the request's own (plan D12, D-65): its pattern, fabric (tuned, per piece) and pieces' layers,
 * as for the garment itself. Its place in `DrapeRequest.outfit` is its layer, innermost first: those without `isOver` are worn
 * under the request's garment, those with it over (a dress over the tee being edited), each after all those without.
 * `isHidden`: kept in the outfit but taken off for now (not draped, not shown); the studio leaves it out of drape requests.
 * `hex`: the colour it is shown in (#rrggbb), as a photo showed it; its kind's own colour when missing (`outfitColour`). Render only.
 */
export type OutfitGarment = Pick<DrapeRequest, "spec" | "fabric" | "tuning" | "pieceFabrics" | "pieceContacts" | "construction"> & { isOver?: true; isHidden?: true; hex?: string };
