import { z } from "zod";
import type { StyleOptions } from "@/types/pattern";
import { SLEEVE_STYLES } from "./sleeveStyles";

/**
 * A garment's style choices as the studio saves and sends them. `skirt` shapes a dress or a skirt, `hasSash` and `dressSleeve` only a dress (a dress without
 * them keeps its one-piece cut), `sleeveStyle` a tee (set in without it), and `hem` and `hasSideSlits` a tee (level and closed
 * without them), `legShape` trousers (as drafted without it), so designs saved before they existed still load.
 */
export const styleSchema = z.object({
  fit: z.enum(["slim", "regular", "oversized"]),
  neckline: z.enum(["crew", "vneck", "scoop", "square", "boat", "offShoulder"]),
  seamAllowance: z.union([z.literal(1), z.literal(1.5)]),
  skirt: z.enum(["straight", "flared", "circle", "gathered"]).optional(),
  hasSash: z.boolean().optional(),
  sashWidth: z.enum(["narrow", "medium", "wide"]).optional(),
  sashFit: z.enum(["snug", "loose"]).optional(),
  deelCuff: z.enum(["pointed"]).optional(),
  deelButtons: z.enum(["none"]).optional(),
  deelTrimWidth: z.enum(["band", "double"]).optional(),
  beltKind: z.enum(["leather", "plates", "cord", "corset"]).optional(),
  beltTie: z.enum(["left", "right", "front", "back", "tucked"]).optional(),
  dressSleeve: z.enum(["none", "short", "threeQuarter", "long"]).optional(),
  sleeveStyle: z.enum(SLEEVE_STYLES).optional(),
  collar: z.enum(["polo", "mandarin", "shirt", "henley", "hood"]).optional(),
  closure: z.enum(["zip"]).optional(),
  hasPocket: z.boolean().optional(),
  hem: z.enum(["straight", "shirttail", "highLow"]).optional(),
  hasSideSlits: z.boolean().optional(),
  hasCuffs: z.boolean().optional(),
  backZip: z.boolean().optional(),
  legShape: z.enum(["straight", "wide", "tapered", "flared"]).optional(),
  jacketCut: z.enum(["casual", "blazer"]).optional(),
}) satisfies z.ZodType<StyleOptions>;
