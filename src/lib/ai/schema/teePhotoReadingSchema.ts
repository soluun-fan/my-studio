import { z } from "zod";
import { readingField } from "./readingField";

/**
 * What the AI returns for a T-shirt photo: the tee studio's style choices plus named sleeve and body lengths.
 * The studio turns the named lengths into centimetres; the AI never returns measurements or geometry.
 */
export const teePhotoReadingSchema = z.object({
  isKnitTee: z.boolean(),
  fit: readingField(z.enum(["slim", "regular", "oversized"])),
  neckline: readingField(z.enum(["crew", "vneck"])),
  sleeve: readingField(z.enum(["short", "three_quarter", "long"])),
  bodyLength: readingField(z.enum(["cropped", "regular", "longline"])),
  notes: z.string(),
});
