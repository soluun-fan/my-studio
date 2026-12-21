import "server-only";
import { auth } from "@clerk/nextjs/server";

/** The signed-in member's Clerk id and session, read on the server from the request's session; nulls when signed out. */
export async function signedInUserId(): Promise<{ userId: string | null; sessionId: string | null }> {
  try {
    const { userId, sessionId } = await auth();
    return { userId, sessionId };
  } catch {
    // No session to read (no Clerk keys, or outside a request): treated as signed out.
    return { userId: null, sessionId: null };
  }
}
