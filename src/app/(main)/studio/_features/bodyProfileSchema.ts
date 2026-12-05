import { z } from "zod";

/** The saved measurement-dialog answer, checked on load so an old or edited save can never break the studio. */
export const bodyProfileSchema = z.object({ wearer: z.enum(["woman", "man"]).nullable() });
