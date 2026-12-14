import type { z } from "zod";
import type { deelPhotoReadingSchema } from "@/lib/ai/schema/deelPhotoReadingSchema";
import type { teePhotoReadingSchema } from "@/lib/ai/schema/teePhotoReadingSchema";
import type { UNDRAFTED_DETAILS } from "@/lib/ai/undraftedDetails";

export type TeePhotoReading = z.infer<typeof teePhotoReadingSchema>;

/** A detail a photo showed that no engine drafts yet. */
export type UndraftedDetail = (typeof UNDRAFTED_DETAILS)[number];

/** Error codes the AI routes return; the UI turns them into friendly, translated messages. */
export type AiErrorCode = "not_configured" | "bad_image" | "bad_request" | "busy" | "refused" | "unreadable" | "failed";

export type AiResult<Data> = { ok: true; data: Data } | { ok: false; code: AiErrorCode | "cancelled" };

export type DeelPhotoReading = z.infer<typeof deelPhotoReadingSchema>;

/** What a vision model is asked: the system prompt, the zod schema its JSON answer must follow, and the line sent with the images. */
export type VisionTask = { prompt: string; schema: z.ZodType; ask: string };
