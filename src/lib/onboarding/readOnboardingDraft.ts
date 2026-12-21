import type { OnboardingDraft } from "@/types/onboarding";
import { onboardingDraftKey } from "./onboardingDraftKey";
import { onboardingDraftSchema } from "./onboardingDraftSchema";

const EMPTY: OnboardingDraft = { step: 0, role: null, roleOther: "", source: null, sourceOther: "" };

/** What the member had picked before a refresh, or a clean start. The second question never opens before the first is answered. */
export function readOnboardingDraft(userId: string): OnboardingDraft {
  try {
    const saved = onboardingDraftSchema.safeParse(JSON.parse(localStorage.getItem(onboardingDraftKey(userId)) ?? "null"));
    if (!saved.success) return EMPTY;
    return saved.data.role ? saved.data : { ...saved.data, step: 0 };
  } catch {
    return EMPTY;
  }
}
