import type { z } from "zod";
import type { onboardingSchema } from "./onboardingSchema";
import { GUEST_ONBOARDING_KEYS } from "./guestOnboardingKeys";

/** Keeps a visitor's two answers in this browser until they sign in (D-100); null once the member's account holds them. */
export function writeGuestAnswers(answers: z.infer<typeof onboardingSchema> | null): void {
  try {
    if (answers) localStorage.setItem(GUEST_ONBOARDING_KEYS.answers, JSON.stringify(answers));
    else localStorage.removeItem(GUEST_ONBOARDING_KEYS.answers);
  } catch {
    // Storage refused: the member is asked again once signed in.
  }
}
