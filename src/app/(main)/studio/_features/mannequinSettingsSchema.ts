import { z } from "zod";

/** The mannequin choices the studio offers. */
export const mannequinSettingsSchema = z.object({
  kind: z.enum(["form", "body"]),
  gender: z.enum(["female", "male"]),
  display: z.enum(["torso", "shoulders", "full", "none"]),
  pose: z.enum(["relaxed", "a_pose", "hands_on_hips", "crossed", "walking"]),
});
