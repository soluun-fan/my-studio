import { z } from "zod";
import { AVATAR_DETAIL_RANGES } from "@/lib/body/avatarDetailRanges";
import { AVATAR, BODY_HEIGHT_CM } from "@/lib/constants";
import { ARM_POSE_RANGES } from "@/lib/mannequin/armPoseRanges";
import { LEG_POSE_RANGES } from "@/lib/mannequin/legPoseRanges";
import type { AvatarDetail } from "@/types/garment3d";

const between = ({ min, max }: { min: number; max: number }) => z.number().min(min).max(max);
const detail = (key: AvatarDetail) => between(AVATAR_DETAIL_RANGES[key]).optional();
const arm = z.object({ raise: between(ARM_POSE_RANGES.raise), swing: between(ARM_POSE_RANGES.swing), elbow: between(ARM_POSE_RANGES.elbow) });
const leg = z.object({ hip: between(LEG_POSE_RANGES.hip), spread: between(LEG_POSE_RANGES.spread), knee: between(LEG_POSE_RANGES.knee) });

/** The mannequin choices the studio offers, with the avatar's own size and detail measurements. */
export const mannequinSettingsSchema = z.object({
  kind: z.enum(["form", "body"]),
  gender: z.enum(["female", "male"]),
  display: z.enum(["torso", "shoulders", "full", "none"]),
  pose: z.enum(["relaxed", "a_pose", "hands_on_hips", "crossed", "walking"]),
  height: between(BODY_HEIGHT_CM).optional(),
  girths: z.object({ bust: between(AVATAR.bust), waist: between(AVATAR.waist), hip: between(AVATAR.hip) }).optional(),
  muscle: z.number().min(0).max(1).optional(),
  friction: z.number().min(0.25).max(3).optional(),
  armPose: z.object({ left: arm, right: arm }).optional(),
  legPose: z.object({ left: leg, right: leg }).optional(),
  details: z.object({
    inseam: detail("inseam"), backLength: detail("backLength"), shoulder: detail("shoulder"), armLength: detail("armLength"),
    neck: detail("neck"), upperArm: detail("upperArm"), thigh: detail("thigh"),
  }).optional(),
});
