import { z } from "zod";
import { dressDesignSchema } from "@/lib/dress/schema/dressDesignSchema";
import { profileSchema } from "@/lib/dress/schema/profileSchema";

export const projectSchema = z.object({
  version: z.literal(1), name: z.string().trim().min(1).max(100),
  design: dressDesignSchema, measurements: profileSchema, view: z.enum(["pattern", "block"]),
});
