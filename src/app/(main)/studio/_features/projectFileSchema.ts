import { z } from "zod";
import { mannequinSettingsSchema } from "./mannequinSettingsSchema";
import { outfitSchema } from "./outfitSchema";
import { pieceFlagsSchema } from "@/lib/pattern/pieceFlagsSchema";
import { pieceLayoutSchema } from "./pieceLayoutSchema";
import { savedTopstitchesSchema } from "@/lib/trims/savedTopstitchesSchema";
import { savedButtonsSchema } from "@/lib/trims/savedButtonsSchema";
import { PROJECT_FILE } from "./projectFileSettings";
import { savedDesignSchema } from "./savedDesignSchema";
import { savedFabricsSchema } from "./savedFabricsSchema";

/**
 * A studio project as saved to a file (CLO's project file): everything the user made, under the same checks as the browser's
 * autosave, so a file edited by hand or saved by an older studio never breaks drafting.
 */
export const projectFileSchema = z.object({
  app: z.literal(PROJECT_FILE.app),
  // Files from older studios open too: every field added since is optional.
  version: z.number().int().min(1).max(PROJECT_FILE.version),
  name: z.string().trim().min(1).max(PROJECT_FILE.nameMax),
  savedAt: z.string(),
  design: savedDesignSchema,
  fabrics: savedFabricsSchema,
  avatar: mannequinSettingsSchema,
  /** Since version 2: pieces moved, turned or flipped on the 2D sheet. */
  layout: pieceLayoutSchema.nullable().optional().catch(null),
  /** Garments worn under the one edited (D12), innermost first; one that no longer reads is left off. */
  outfit: outfitSchema.optional().catch(undefined),
  /** Pieces hidden or locked (A5). */
  pieceFlags: pieceFlagsSchema.optional().catch(undefined),
  /** Topstitches (G3); ones that no longer read are left off. */
  topstitches: savedTopstitchesSchema.optional().catch(undefined),
  /** Buttons and buttonholes (G1); ones that no longer read are left off. */
  buttons: savedButtonsSchema.optional().catch(undefined),
});

export type ProjectFile = z.infer<typeof projectFileSchema>;
