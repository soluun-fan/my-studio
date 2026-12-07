import "server-only";
import type Anthropic from "@anthropic-ai/sdk";
import type { TeePhotoReading } from "@/types/ai";
import type { Locale } from "@/types/i18n";
import { parseWithClaude } from "./parseWithClaude";
import { REPLY_LANGUAGE } from "./replyLanguage";
import { teePhotoReadingSchema } from "./schema/teePhotoReadingSchema";
import { TEE_PHOTO_PROMPT } from "./teePhotoPrompt";

type ImageBlock = Anthropic.Beta.Messages.BetaImageBlockParam;

/** Photo → T-shirt style reading for the tee studio. */
export async function analyseTeePhoto(photo: ImageBlock, locale: Locale, signal?: AbortSignal): Promise<TeePhotoReading> {
  const reading = await parseWithClaude(
    teePhotoReadingSchema,
    TEE_PHOTO_PROMPT,
    [photo, { type: "text", text: `Read this top. Write notes in ${REPLY_LANGUAGE[locale]}.` }],
    signal,
  );
  return { ...reading, notes: reading.notes.trim() };
}
