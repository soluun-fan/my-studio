import "server-only";
import { AI_SETTINGS } from "@/lib/ai/aiSettings";
import { AiError } from "./AiError";

type ImageType = (typeof AI_SETTINGS.imageTypes)[number];
export type EncodedPhoto = { data: string; mediaType: ImageType };

const isImageType = (type: string): type is ImageType => (AI_SETTINGS.imageTypes as readonly string[]).includes(type);

/** Reads and validates one uploaded image for the vision model. */
export async function readImageField(form: FormData, fileKey: string): Promise<EncodedPhoto | null> {
  const file = form.get(fileKey);
  if (!(file instanceof File) || file.size === 0) return null;
  if (!isImageType(file.type) || file.size > AI_SETTINGS.maxImageBytes) throw new AiError("bad_image", 400);

  return { data: Buffer.from(await file.arrayBuffer()).toString("base64"), mediaType: file.type };
}
