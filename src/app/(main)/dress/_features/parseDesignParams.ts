import { z } from "zod";
import { dressDesignSchema } from "@/lib/dress/schema/dressDesignSchema";
import type { DressDesign } from "@/types/dressPattern";

type SearchParams = { [key: string]: string | string[] | undefined };

/** The design in the URL; any missing or unknown value falls back to a sensible default. */
const designParams = z.object({
  garment: dressDesignSchema.shape.garment.catch("dress"),
  fabric: dressDesignSchema.shape.fabric.catch("medium_woven"),
  fit: dressDesignSchema.shape.fit.catch("fitted"),
  sleeve: dressDesignSchema.shape.sleeve.catch("sleeveless"),
  skirt: dressDesignSchema.shape.skirt.catch("straight"),
  length: dressDesignSchema.shape.length.catch("knee"),
  closure: dressDesignSchema.shape.closure.catch("center_back_zip"),
});

export function parseDesignParams(searchParams: SearchParams): DressDesign {
  return designParams.parse(searchParams);
}
