import { z } from "zod";

/** Editable adult profile, in cm. Bounds prevent non-finite or degenerate drafts, not a fit guarantee. */
export const profileSchema = z.object({
  bust: z.number().min(76).max(140), waist: z.number().min(50).max(140), hips: z.number().min(76).max(160),
  backWidth: z.number().min(26).max(48), chest: z.number().min(24).max(48),
  shoulder: z.number().min(9).max(18), neck: z.number().min(28).max(48), dart: z.number().min(4).max(12),
  topArm: z.number().min(20).max(55), wrist: z.number().min(12).max(26),
  napeToWaist: z.number().min(32).max(52), frontShoulderToWaist: z.number().min(32).max(56),
  armscyeDepth: z.number().min(16).max(30), waistToHip: z.number().min(15).max(30),
  waistToKnee: z.number().min(40).max(75), waistToFloor: z.number().min(80).max(125),
  sleeveLength: z.number().min(45).max(75),
}).superRefine((m, ctx) => {
  if (m.armscyeDepth + 8 > m.napeToWaist) ctx.addIssue({ code: "custom", path: ["armscyeDepth"], message: "depth" });
  if (m.backWidth + m.chest > m.bust - 6) ctx.addIssue({ code: "custom", path: ["chest"], message: "width" });
  if (m.waistToHip + 5 >= m.waistToKnee - 15) ctx.addIssue({ code: "custom", path: ["waistToHip"], message: "length" });
});
