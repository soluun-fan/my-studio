import { z } from "zod";
import { ADDED_PART_VALUES } from "../addedPartValues";

const { name, on, depth, fullness, tiers, confidence } = ADDED_PART_VALUES;

/**
 * The sewn-on parts a photo shows that no other field covers, in words only: never a measurement or a shape. Optional, so a reader that
 * leaves the list out is read as having seen none.
 */
export const addedPartsReadingSchema = z.array(z.object({
  name: z.enum(name), on: z.enum(on), depth: z.enum(depth), gather: z.enum(fullness), flare: z.enum(fullness), tiers: z.enum(tiers),
  /** How sure the reader is; one that does not say is taken as fairly sure. */
  confidence: z.enum(confidence).optional(),
})).max(4).optional();
