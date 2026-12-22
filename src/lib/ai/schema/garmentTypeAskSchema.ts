import { z } from "zod";
import { GARMENT_TYPES } from "../garmentTypes";

/** The answer the garment-type request is held to (D-88): one plain enum, so its grammar is tiny. */
export const garmentTypeAskSchema = z.object({ garmentType: z.enum(GARMENT_TYPES) });
