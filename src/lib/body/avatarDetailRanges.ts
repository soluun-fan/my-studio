import type { AvatarDetail } from "@/types/garment3d";

/**
 * The detail measurements an avatar may be given (cm), in the order the editor lists them, with the range each allows: about what
 * adult size charts span. `isBodyOnly`: a dress form has no use for it (it ends at the hips; its arms are a form's own).
 */
export const AVATAR_DETAIL_RANGES: Record<AvatarDetail, { min: number; max: number; isBodyOnly?: true }> = {
  shoulder: { min: 30, max: 50 },
  backLength: { min: 30, max: 52 },
  neck: { min: 26, max: 48 },
  armLength: { min: 40, max: 70, isBodyOnly: true },
  upperArm: { min: 22, max: 46, isBodyOnly: true },
  inseam: { min: 60, max: 95, isBodyOnly: true },
  thigh: { min: 40, max: 85, isBodyOnly: true },
};
