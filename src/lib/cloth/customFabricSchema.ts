import { z } from "zod";
import { fabricIdSchema } from "./fabricIdSchema";

/** A measurement: positive, finite and below a bound no real cloth reaches, so a typo is refused instead of draped. */
const measured = (max: number) => z.number().positive().max(max).optional();

/** A fabric made by the user from test results (`CustomFabric`), as kept in browser storage or a project file. */
export const customFabricSchema = z.object({
  id: z.string().regex(/^custom-\d+$/) as z.ZodType<`custom-${number}`>,
  name: z.string().trim().min(1).max(60),
  base: fabricIdSchema,
  tests: z.object({
    gsm: measured(2000),
    bendingWarpCm: measured(30),
    bendingWeftCm: measured(30),
    extensionWarpPct: measured(500),
    extensionWeftPct: measured(500),
    biasExtensionPct: measured(500),
  }).strict(),
}).strict();
