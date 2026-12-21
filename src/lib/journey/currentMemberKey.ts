import "server-only";
import { auth } from "@clerk/nextjs/server";
import { isClerkConfigured } from "@/lib/auth/isClerkConfigured";
import { memberKeyOf } from "./memberKeyOf";

/** The signed-in member's key; null when signed out, without Clerk, or when the session cannot be read. */
export async function currentMemberKey(): Promise<string | null> {
  if (!isClerkConfigured) return null;
  try {
    const { userId } = await auth();
    return userId ? memberKeyOf(userId) : null;
  } catch {
    return null;
  }
}
