import { z } from "zod";

/**
 * What Claude reports about a deel photo: design choices only, never sizes or geometry (those come from the wearer's
 * measurements and the drafting engine). "unclear" is always allowed so the model never has to guess.
 */
export const deelPhotoReadingSchema = z.object({
  isDeel: z.boolean().describe("True only if the main garment is a Mongolian deel (or a deel-style robe)."),
  style: z.enum(["women_traditional", "men_traditional", "modern", "children", "unclear"]),
  silhouette: z.enum(["straight", "a_line", "fitted", "loose", "unclear"]),
  length: z.enum(["ankle", "mid_calf", "knee", "above_knee", "unclear"]),
  collar: z.enum(["stand", "none", "shirt", "other", "unclear"]),
  opening: z.enum(["side_enger", "centre_front", "double_breasted", "other", "unclear"]),
  closure: z.enum(["knot_buttons", "buttons", "zip", "hidden", "unclear"]),
  sleeves: z.enum(["cut_in_one", "set_in", "raglan", "short", "sleeveless", "unclear"]),
  cuff: z.enum(["nudarga", "band", "plain", "unclear"]),
  waist: z.enum(["sash", "fitted", "loose", "unclear"]),
  decorations: z.array(z.enum(["piping", "contrast_trim", "brocade", "embroidery", "none"])),
  primaryColor: z.string().describe('The main fabric colour as "#rrggbb", or "" if it cannot be seen.'),
  summaryMn: z.string().describe("One or two short sentences in Mongolian (Cyrillic) describing the design."),
  confidence: z.enum(["high", "medium", "low"]),
});
