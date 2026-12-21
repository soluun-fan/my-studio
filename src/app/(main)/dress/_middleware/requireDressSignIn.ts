import "server-only";
import { recordLogin } from "@/lib/activity/recordLogin";
import { requireSignIn } from "@/lib/auth/requireSignIn";

/** Only members open the dress studio and its templates; their first visit in a session counts as a login. */
export async function requireDressSignIn(): Promise<void> {
  await requireSignIn("/dress");
  await recordLogin();
}
