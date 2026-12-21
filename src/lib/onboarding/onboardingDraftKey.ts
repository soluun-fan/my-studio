/** Where a member's half-answered questions are kept in this browser (each account its own). */
export function onboardingDraftKey(userId: string): string {
  return `uran.onboarding.${userId}`;
}
