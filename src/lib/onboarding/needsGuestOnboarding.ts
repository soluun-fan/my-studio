import { GUEST_ONBOARDING_KEYS } from "./guestOnboardingKeys";
import { readGuestAnswers } from "./readGuestAnswers";

/** Whether a signed-out visitor is still to be asked (D-100): not when they answered, nor when they went to sign in without answering. */
export function needsGuestOnboarding(): boolean {
  try {
    if (sessionStorage.getItem(GUEST_ONBOARDING_KEYS.skipped)) return false;
  } catch {
    return false;
  }
  return readGuestAnswers() === null;
}
