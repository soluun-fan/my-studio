import "server-only";
import type Anthropic from "@anthropic-ai/sdk";
import { AI_SETTINGS } from "@/lib/ai/aiSettings";
import { AiError } from "./AiError";

type ImageBlock = Anthropic.Beta.Messages.BetaImageBlockParam;
type ImageType = (typeof AI_SETTINGS.imageTypes)[number];

const isImageType = (type: string): type is ImageType => (AI_SETTINGS.imageTypes as readonly string[]).includes(type);

/**
 * Reads one photo from the upload form: an image file under `fileKey`, or an https link under `urlKey`
 * (passed to Claude as-is, so this server never fetches user-supplied URLs). Returns null when neither is set.
 */
export async function readImageField(form: FormData, fileKey: string, urlKey: string): Promise<ImageBlock | null> {
  const file = form.get(fileKey);
  if (file instanceof File && file.size > 0) {
    if (!isImageType(file.type) || file.size > AI_SETTINGS.maxImageBytes) throw new AiError("bad_image", 400);
    const data = Buffer.from(await file.arrayBuffer()).toString("base64");
    return { type: "image", source: { type: "base64", media_type: file.type, data } };
  }

  const link = form.get(urlKey);
  if (typeof link !== "string" || !link.trim()) return null;
  let url: URL;
  try {
    url = new URL(link.trim());
  } catch {
    throw new AiError("bad_image", 400);
  }
  if (url.protocol !== "https:" || url.href.length > AI_SETTINGS.maxUrlChars) throw new AiError("bad_image", 400);
  return { type: "image", source: { type: "url", url: url.href } };
}
