import { z } from "zod";
import { MEMBER_ROLES } from "./memberRoles";
import { MEMBER_SOURCES } from "./memberSources";

const words = z.string().trim().max(80).optional();

/** Both answers, each with a few words when "Other" was picked. */
export const onboardingSchema = z.object({ role: z.enum(MEMBER_ROLES), roleOther: words, source: z.enum(MEMBER_SOURCES), sourceOther: words });
