import { z } from "zod";
import { UNDRAFTED_DETAILS } from "@/lib/ai/undraftedDetails";
import type { UndraftedDetail } from "@/types/ai";

const detailsSchema = z.array(z.enum(UNDRAFTED_DETAILS)).max(6);

/** The `?details=hood,pockets` a photo link carries (what the photo showed that Uran does not draft); empty when missing or not valid. */
export function readDetailsParam(value: string | string[] | undefined): UndraftedDetail[] {
  if (typeof value !== "string" || !value) return [];
  const parsed = detailsSchema.safeParse([...new Set(value.split(","))]);
  return parsed.success ? parsed.data : [];
}
