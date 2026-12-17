import { z } from "zod";
import type { CutMode } from "@/types/cutPiece";
import type { InternalLine } from "@/types/internalLines";

/** A Cut or Cut & Sew asked for (B9): the internal line to cut along and how. */
export const cutRequestSchema = z.object({
  line: z.custom<InternalLine["id"]>((value) => typeof value === "string" && /^line-[1-9]\d{0,3}$/.test(value)),
  mode: z.enum(["cut", "cutAndSew"]) as z.ZodType<CutMode>,
});
