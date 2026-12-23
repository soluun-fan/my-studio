"use client";

import { usePathname, useRouter } from "next/navigation";
import { useState, useSyncExternalStore } from "react";
import { AUTH_PATHS } from "@/lib/auth/authPaths";
import { needsGuestOnboarding } from "./needsGuestOnboarding";
import { skipGuestOnboarding } from "./skipGuestOnboarding";

/** Browser storage tells no page when it changes here: it is read again on each render. */
const unwatched = () => () => {};

/**
 * A signed-out visitor's questions (D-100): asked on whichever page they arrive at, before they sign in. Answered, or skipped to
 * sign in to an account they have, the window goes and they are taken to sign in, then back to the page; on the sign-in or
 * sign-up page itself the window only goes, so the way back Clerk was given stays.
 */
export function useGuestOnboarding() {
  const isNeeded = useSyncExternalStore(unwatched, needsGuestOnboarding, () => false);
  const [isClosed, setIsClosed] = useState(false);
  const pathname = usePathname();
  const router = useRouter();
  const isOnAuthPage = pathname.startsWith(AUTH_PATHS.signIn) || pathname.startsWith(AUTH_PATHS.signUp);

  const goToSignIn = () => {
    setIsClosed(true);
    if (isOnAuthPage) return;
    router.push(`${AUTH_PATHS.signIn}?redirect_url=${encodeURIComponent(window.location.href)}`);
  };

  return {
    isAsking: isNeeded && !isClosed,
    finish: goToSignIn,
    skip: () => { skipGuestOnboarding(); goToSignIn(); },
  };
}
