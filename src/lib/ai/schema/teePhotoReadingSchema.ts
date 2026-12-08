import { z } from "zod";
import { readingField } from "./readingField";

/**
 * What the AI returns for a garment photo: which garment it is plus the style choices and named lengths that apply.
 * The studio turns the named lengths into centimetres; the AI never returns measurements or geometry.
 */
export const teePhotoReadingSchema = z.object({
  garment: z.enum(["tee", "dress", "skirt", "pants", "other"]),
  fit: readingField(z.enum(["slim", "regular", "oversized"])),
  neckline: readingField(z.enum(["crew", "vneck"])),
  sleeve: readingField(z.enum(["short", "three_quarter", "long"])),
  bodyLength: readingField(z.enum(["cropped", "regular", "longline"])),
  lengthClass: readingField(z.enum(["short", "medium", "long"])),
});
