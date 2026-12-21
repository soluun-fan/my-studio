import { z } from "zod";
import { MEMBER_ROLES } from "./memberRoles";
import { MEMBER_SOURCES } from "./memberSources";

/** The questions half answered, as this browser keeps them: which one is shown and what was picked so far. */
export const onboardingDraftSchema = z.object({
  step: z.union([z.literal(0), z.literal(1)]),
  role: z.enum(MEMBER_ROLES).nullable(),
  roleOther: z.string().max(80),
  source: z.enum(MEMBER_SOURCES).nullable(),
  sourceOther: z.string().max(80),
});
