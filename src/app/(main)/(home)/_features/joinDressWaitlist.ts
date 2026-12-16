/**
 * Saves an email for "tell me when the dress studio opens".
 * TODO(owner): not connected to anything yet: decide where the list lives (e.g. a Supabase table through a server action,
 * or a mailing-list service). Until then it always fails, so the form never claims an email was saved.
 */
export async function joinDressWaitlist(email: string): Promise<void> {
  void email;
  throw new Error("The dress waitlist is not connected yet.");
}
