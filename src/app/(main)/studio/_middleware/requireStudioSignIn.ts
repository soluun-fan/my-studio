import "server-only";
import { recordLogin } from "@/lib/activity/recordLogin";
import { requireSignIn } from "@/lib/auth/requireSignIn";

/** Only members open the studio (templates and Pro mode included); their first visit in a session counts as a login. */
export async function requireStudioSignIn(): Promise<void> {
  await requireSignIn("/studio");
  await recordLogin();
}
