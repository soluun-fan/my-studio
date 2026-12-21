"use client";

import { useEffect, useState } from "react";
import OnboardingDialog from "@/components/onboarding/OnboardingDialog";
import { sendJourneyEvent } from "@/lib/journey/sendJourneyEvent";
import type { Dictionary } from "@/types/i18n";

type VisitCounterProps = { userId: string | null; text: Dictionary["onboarding"] };

/** Reports the visit (again once somebody signs in), and asks a member the two first questions when the server says to. */
export default function VisitCounter({ userId, text }: VisitCounterProps) {
  const [askedUser, setAskedUser] = useState<string | null>(null);

  useEffect(() => {
    let isCurrent = true;
    void sendJourneyEvent({ name: "visit" }).then((shouldAsk) => {
      if (isCurrent && shouldAsk) setAskedUser(userId);
    });
    return () => { isCurrent = false; };
  }, [userId]);

  if (!askedUser || askedUser !== userId) return null;
  return <OnboardingDialog userId={userId} text={text} onDone={() => setAskedUser(null)} />;
}
