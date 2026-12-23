import { GUEST_ONBOARDING_KEYS } from "./guestOnboardingKeys";

/** A visitor with an account goes to sign in without answering: not asked again in this tab (D-100); once signed in, asked if still unanswered. */
export function skipGuestOnboarding(): void {
  try {
    sessionStorage.setItem(GUEST_ONBOARDING_KEYS.skipped, "1");
  } catch {
    // Storage refused: the questions may show again on the next page.
  }
}
