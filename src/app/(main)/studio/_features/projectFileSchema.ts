import { z } from "zod";
import { mannequinSettingsSchema } from "./mannequinSettingsSchema";
import { PROJECT_FILE } from "./projectFileSettings";
import { savedDesignSchema } from "./savedDesignSchema";
import { savedFabricsSchema } from "./savedFabricsSchema";

/**
 * A studio project as saved to a file (CLO's project file): everything the user made, under the same checks as the browser's
 * autosave, so a file edited by hand or saved by an older studio never breaks drafting.
 */
export const projectFileSchema = z.object({
  app: z.literal(PROJECT_FILE.app),
  version: z.literal(PROJECT_FILE.version),
  name: z.string().trim().min(1).max(PROJECT_FILE.nameMax),
  savedAt: z.string(),
  design: savedDesignSchema,
  fabrics: savedFabricsSchema,
  avatar: mannequinSettingsSchema,
});

export type ProjectFile = z.infer<typeof projectFileSchema>;
