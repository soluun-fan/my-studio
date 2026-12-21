import "server-only";
import { signedInUserId } from "@/lib/auth/signedInUserId";
import { memberKeyOf } from "./memberKeyOf";

/** The signed-in member's key; null when signed out, without Clerk, or when the session cannot be read. */
export async function currentMemberKey(): Promise<string | null> {
  const { userId } = await signedInUserId();
  return userId ? memberKeyOf(userId) : null;
}
