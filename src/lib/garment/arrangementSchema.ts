import { z } from "zod";
import type { Arrangement, ArrangementPointId } from "@/types/arrangement";
import { ARRANGEMENT_POINTS } from "./arrangementPoints";

/** At most this many pieces placed by a point: more than a garment has pieces (24 drawn, cut in pairs, and the drafted ones). */
const MOST = 64;

const point = z.enum(ARRANGEMENT_POINTS as [ArrangementPointId, ...ArrangementPointId[]]);
/** A piece moved by hand in 3D (D9), within reach of the body: a turn and a half round it, a metre up or down, 30 cm out. */
const moved = z.strictObject({
  point: point.optional(), around: z.number().min(-3 * Math.PI).max(3 * Math.PI).optional(), up: z.number().min(-1).max(1).optional(),
  out: z.number().min(0).max(0.3).optional(), spin: z.number().min(-360).max(360).optional(),
});

/** Pieces put on arrangement points (`GarmentSpec.arrangement`, C6), maybe moved by hand (D9), checked wherever a spec comes in: the drape service and the saved design. */
export const arrangementSchema: z.ZodType<Arrangement> = z
  .record(z.string().regex(/^[\w-]{1,64}$/), z.union([point, moved]))
  .refine((arrangement) => Object.keys(arrangement).length <= MOST);
