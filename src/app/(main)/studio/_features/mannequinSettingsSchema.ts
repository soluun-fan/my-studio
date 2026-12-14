import { z } from "zod";
import { AVATAR, BODY_HEIGHT_CM, UPPER_ARM_CM } from "@/lib/constants";

const girth = ({ min, max }: { min: number; max: number }) => z.number().min(min).max(max);
const dial = z.number().min(AVATAR.dial.min).max(AVATAR.dial.max).optional();

/** The mannequin choices the studio offers, with the avatar's own size and proportions. */
export const mannequinSettingsSchema = z.object({
  kind: z.enum(["form", "body"]),
  gender: z.enum(["female", "male"]),
  display: z.enum(["torso", "shoulders", "full", "none"]),
  pose: z.enum(["relaxed", "a_pose", "hands_on_hips", "crossed", "walking"]),
  height: z.number().min(BODY_HEIGHT_CM.min).max(BODY_HEIGHT_CM.max).optional(),
  upperArm: z.number().min(UPPER_ARM_CM.min).max(UPPER_ARM_CM.max).optional(),
  girths: z.object({ bust: girth(AVATAR.bust), waist: girth(AVATAR.waist), hip: girth(AVATAR.hip) }).optional(),
  dials: z.object({ shoulders: dial, cup: dial, torsoLength: dial, armLength: dial, legLength: dial, neck: dial, seat: dial }).optional(),
});
