import type { z } from "zod";
import type { projectSchema } from "@/lib/projects/projectSchema";

export type PatternProject = z.infer<typeof projectSchema>;
