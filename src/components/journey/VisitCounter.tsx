"use client";

import { useEffect, useState } from "react";
import GuestOnboarding from "@/components/onboarding/GuestOnboarding";
import OnboardingDialog from "@/components/onboarding/OnboardingDialog";
import { sendJourneyEvent } from "@/lib/journey/sendJourneyEvent";
import { answerOnSignIn } from "@/lib/onboarding/answerOnSignIn";
import type { Dictionary } from "@/types/i18n";

/** `asksVisitors` only where visitors can sign in (Clerk): a signed-out visitor is then asked first (D-100). */
type VisitCounterProps = { userId: string | null; text: Dictionary["onboarding"]; asksVisitors?: boolean };

/**
 * Reports the visit (again once somebody signs in). A signed-out visitor is asked the two first questions before signing in;
 * once signed in, their answers go to the account, and a member who never answered is asked when the server says to.
 */
export default function VisitCounter({ userId, text, asksVisitors = false }: VisitCounterProps) {
  const [askedUser, setAskedUser] = useState<string | null>(null);

  useEffect(() => {
    let isCurrent = true;
    void sendJourneyEvent({ name: "visit" }).then(async (shouldAsk) => {
      const isAsked = userId ? await answerOnSignIn(userId, shouldAsk) : shouldAsk;
      if (isCurrent && isAsked) setAskedUser(userId);
    });
    return () => { isCurrent = false; };
  }, [userId]);

  if (!userId && asksVisitors) return <GuestOnboarding text={text} />;
  if (!askedUser || askedUser !== userId) return null;
  return <OnboardingDialog userId={userId} text={text} onDone={() => setAskedUser(null)} />;
}
