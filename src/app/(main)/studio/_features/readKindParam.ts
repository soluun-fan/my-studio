import { z } from "zod";
import { DEFAULT_SPEC, GARMENT_KINDS } from "@/lib/constants";
import { applyGarmentKind } from "@/lib/pattern/applyGarmentKind";
import type { GarmentSpec } from "@/types/pattern";

const kindParamSchema = z.object({ garment: z.enum(GARMENT_KINDS) });

/** A `?garment=<kind>` link with nothing else of the garment named: that kind at the default size. Undefined for any other value. */
export function readKindParam(params: Record<string, string | string[] | undefined>): GarmentSpec | undefined {
  const parsed = kindParamSchema.safeParse(params);
  return parsed.success ? applyGarmentKind(DEFAULT_SPEC, parsed.data.garment) : undefined;
}
