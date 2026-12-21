import type { OnboardingDraft } from "@/types/onboarding";
import { onboardingDraftKey } from "./onboardingDraftKey";

/** Keeps the answers so far in this browser; null once they are saved for good. */
export function writeOnboardingDraft(userId: string, draft: OnboardingDraft | null): void {
  try {
    if (draft) localStorage.setItem(onboardingDraftKey(userId), JSON.stringify(draft));
    else localStorage.removeItem(onboardingDraftKey(userId));
  } catch {
    // Storage refused: a refresh starts over.
  }
}
