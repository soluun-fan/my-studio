import { z } from "zod";
import { FABRIC_UPLOAD_LIMITS } from "./fabricUploadLimits";

const { maxChars, widthMm } = FABRIC_UPLOAD_LIMITS;

/** A fabric picture as saved (`FabricUpload`): a JPEG, PNG or WebP data URL within its size, and a repeat width within range. */
export const fabricUploadSchema = z.object({
  image: z.string().max(maxChars).regex(/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/]+=*$/),
  widthMm: z.number().min(widthMm.min).max(widthMm.max),
  hasRelief: z.boolean(),
}).strict();
