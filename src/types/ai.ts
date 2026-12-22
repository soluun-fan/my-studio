import type { z } from "zod";
import type { teePhotoReadingSchema } from "@/lib/ai/schema/teePhotoReadingSchema";
import type { EncodedPhoto } from "@/lib/ai/readImageField";
import type { UNDRAFTED_DETAILS } from "@/lib/ai/undraftedDetails";

type ParsedReading = z.infer<typeof teePhotoReadingSchema>;
/** What is worn below a top: always parsed (a reader that leaves it out reads none), optional for readings built by hand. */
type LowerFields = "lowerGarment" | "lowerFit" | "lowerLength";
export type TeePhotoReading = Omit<ParsedReading, LowerFields> & Partial<Pick<ParsedReading, LowerFields>>;
/** A photo read twice at once (`readTwice`): the reading the studio opens with, and the second, null when it failed or came too late. */
export type PhotoReadings = { reading: TeePhotoReading; second: TeePhotoReading | null };

/** A detail a photo showed that no engine drafts yet. */
export type UndraftedDetail = (typeof UNDRAFTED_DETAILS)[number];

/** Error codes the AI routes return; the UI turns them into friendly, translated messages. */
export type AiErrorCode = "not_configured" | "bad_image" | "bad_request" | "busy" | "refused" | "unreadable" | "failed";

export type AiResult<Data> = { ok: true; data: Data } | { ok: false; code: AiErrorCode | "cancelled" };

/** One vision backend that reads a garment photo; its raw answer is checked by the schema before use. */
export type PhotoReader = { name: "claude" | "gemini" | "groq" | "ollama"; read: (photo: EncodedPhoto, signal?: AbortSignal) => Promise<unknown> };

/** What one reader is asked (D-67): its instructions, the user's words, the shape its JSON answer must take and, for a photo, the photo. */
export type ReaderAsk = { system: string; text: string; schema: z.ZodType; photo?: EncodedPhoto };
/** One backend in the chain the photo route and the describe-a-part box both ask, in the same order. */
export type AskReader = { name: PhotoReader["name"]; ask: (ask: ReaderAsk, signal?: AbortSignal) => Promise<unknown> };
