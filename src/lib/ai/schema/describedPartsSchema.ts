import { z } from "zod";
import { addedPartsReadingSchema } from "./addedPartsReadingSchema";

/** A reader's answer to a part described in words (D-67): the same words for each part as a photo's (`addedPartsReadingSchema`), never a size or shape. */
export const describedPartsSchema = z.object({ parts: addedPartsReadingSchema });
