import { z } from "zod";
import { BODY_HEIGHT_CM, UPPER_ARM_CM } from "@/lib/constants";

/** The mannequin choices the studio offers. */
export const mannequinSettingsSchema = z.object({
  kind: z.enum(["form", "body"]),
  gender: z.enum(["female", "male"]),
  display: z.enum(["torso", "shoulders", "full", "none"]),
  pose: z.enum(["relaxed", "a_pose", "hands_on_hips", "crossed", "walking"]),
  height: z.number().int().min(BODY_HEIGHT_CM.min).max(BODY_HEIGHT_CM.max).optional(),
  upperArm: z.number().int().min(UPPER_ARM_CM.min).max(UPPER_ARM_CM.max).optional(),
});
