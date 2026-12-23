"use client";

import { useGuestOnboarding } from "@/lib/onboarding/useGuestOnboarding";
import type { Dictionary } from "@/types/i18n";
import OnboardingDialog from "./OnboardingDialog";

/** The two first questions for a signed-out visitor, before they sign in (D-100); their answers reach the account once they do. */
export default function GuestOnboarding({ text }: { text: Dictionary["onboarding"] }) {
  const guest = useGuestOnboarding();
  if (!guest.isAsking) return null;
  return <OnboardingDialog userId="guest" text={text} onDone={guest.finish} onSignIn={guest.skip} />;
}
