/**
 * Where a visitor's answers wait in this browser until they sign in (D-100): the finished answers in local storage, and in
 * session storage that they chose to sign in without answering.
 */
export const GUEST_ONBOARDING_KEYS = { answers: "uran.onboarding.guest.answers", skipped: "uran.onboarding.guest.skipped" } as const;
