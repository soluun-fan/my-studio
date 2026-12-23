import type { z } from "zod";
import { GUEST_ONBOARDING_KEYS } from "./guestOnboardingKeys";
import { onboardingSchema } from "./onboardingSchema";

/** The two answers a visitor gave before signing in (D-100), or null when there are none or they no longer read. */
export function readGuestAnswers(): z.infer<typeof onboardingSchema> | null {
  try {
    const saved = onboardingSchema.safeParse(JSON.parse(localStorage.getItem(GUEST_ONBOARDING_KEYS.answers) ?? "null"));
    return saved.success ? saved.data : null;
  } catch {
    return null;
  }
}
