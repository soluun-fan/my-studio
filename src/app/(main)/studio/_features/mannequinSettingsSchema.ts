import { z } from "zod";
import { BODY_HEIGHT_CM } from "@/lib/constants";

/** The mannequin choices the studio offers. */
export const mannequinSettingsSchema = z.object({
  kind: z.enum(["form", "body"]),
  gender: z.enum(["female", "male"]),
  display: z.enum(["torso", "shoulders", "full", "none"]),
  pose: z.enum(["relaxed", "a_pose", "hands_on_hips", "crossed", "walking"]),
  height: z.number().int().min(BODY_HEIGHT_CM.min).max(BODY_HEIGHT_CM.max).optional(),
});
