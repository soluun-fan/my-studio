import { z } from "zod";
import { GARMENT_KINDS } from "@/lib/constants";
import { topstitchSchema } from "./topstitchSchema";
import { TOPSTITCH } from "./topstitchSettings";

/** A garment's topstitches with the kind of garment they belong to, as kept in browser storage and the project file (G3). */
export const savedTopstitchesSchema = z.object({ kind: z.enum(GARMENT_KINDS), stitches: z.array(topstitchSchema).max(TOPSTITCH.most) });
