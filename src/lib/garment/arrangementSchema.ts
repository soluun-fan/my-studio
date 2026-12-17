import { z } from "zod";
import type { Arrangement, ArrangementPointId } from "@/types/arrangement";
import { ARRANGEMENT_POINTS } from "./arrangementPoints";

/** At most this many pieces placed by a point: more than a garment has pieces (24 drawn, cut in pairs, and the drafted ones). */
const MOST = 64;

/** Pieces put on arrangement points (`GarmentSpec.arrangement`, C6), checked wherever a spec comes in: the drape service and the saved design. */
export const arrangementSchema: z.ZodType<Arrangement> = z
  .record(z.string().regex(/^[\w-]{1,64}$/), z.enum(ARRANGEMENT_POINTS as [ArrangementPointId, ...ArrangementPointId[]]))
  .refine((arrangement) => Object.keys(arrangement).length <= MOST);
