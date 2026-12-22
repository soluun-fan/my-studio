import { z } from "zod";
import { DECORATION_VALUES } from "../decorationValues";

/**
 * The answer a decorations reader is held to (D-86), asked in a request of its own: kind and place as words, the box as four
 * numbers. Kept small on purpose: no bounds and no list length, which grow Claude's answer grammar ("The compiled grammar is
 * too large", 400); the numbers are clamped to the 0–1000 grid and checked afterwards (`withReadableDecorations`).
 */
export const decorationsAskSchema = z.object({
  decorations: z.array(z.object({
    kind: z.enum(DECORATION_VALUES.kind),
    on: z.enum(DECORATION_VALUES.on),
    box: z.object({ left: z.number(), top: z.number(), right: z.number(), bottom: z.number() }),
  })),
});
