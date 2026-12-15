import { z } from "zod";
import { customFabricSchema } from "@/lib/cloth/customFabricSchema";
import { SAVED_DESIGN } from "@/lib/constants";
import type { CustomFabric } from "@/types/fabricKit";

/** The fabrics made from test results saved in this browser; a fabric that no longer checks out is dropped, the rest kept. */
export function readCustomFabrics(): CustomFabric[] {
  try {
    const raw = window.localStorage.getItem(SAVED_DESIGN.customFabricsKey);
    if (!raw) return [];
    const list = z.array(z.unknown()).safeParse(JSON.parse(raw));
    if (!list.success) return [];
    return list.data.flatMap((item) => {
      const parsed = customFabricSchema.safeParse(item);
      return parsed.success ? [parsed.data] : [];
    });
  } catch {
    return [];
  }
}
