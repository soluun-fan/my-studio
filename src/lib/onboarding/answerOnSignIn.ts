import { onboardingDraftKey } from "./onboardingDraftKey";
import { readGuestAnswers } from "./readGuestAnswers";
import { saveOnboarding } from "./saveOnboarding";
import { writeGuestAnswers } from "./writeGuestAnswers";

/**
 * Once a member is signed in (D-100): the answers they gave as a visitor go to their account without asking again. Resolves to
 * whether the questions must still be shown: none were given, or saving them failed (then they open already filled in).
 */
export async function answerOnSignIn(userId: string, isAsked: boolean): Promise<boolean> {
  const answers = readGuestAnswers();
  if (!answers) return isAsked;
  // This account answered before (on another visit): the visitor's answers are not needed.
  if (!isAsked) {
    writeGuestAnswers(null);
    return false;
  }
  const { ok } = await saveOnboarding(answers).catch(() => ({ ok: false }));
  if (ok) {
    writeGuestAnswers(null);
    return false;
  }
  try {
    localStorage.setItem(onboardingDraftKey(userId), JSON.stringify({ ...answers, step: 1, roleOther: answers.roleOther ?? "", sourceOther: answers.sourceOther ?? "" }));
  } catch {
    // Storage refused: the questions open empty.
  }
  return true;
}
