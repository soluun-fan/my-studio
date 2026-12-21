import type { z } from "zod";
import type { MEMBER_ROLES } from "@/lib/onboarding/memberRoles";
import type { MEMBER_SOURCES } from "@/lib/onboarding/memberSources";
import type { onboardingDraftSchema } from "@/lib/onboarding/onboardingDraftSchema";

export type MemberRole = (typeof MEMBER_ROLES)[number];
export type MemberSource = (typeof MEMBER_SOURCES)[number];
export type OnboardingDraft = z.infer<typeof onboardingDraftSchema>;
