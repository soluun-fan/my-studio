import "server-only";
import { isClerkConfigured } from "./isClerkConfigured";
import { signedInUserId } from "./signedInUserId";

type MemberCheck = { ok: true; userId: string | null; sessionId: string | null } | { ok: false; response: Response };

/**
 * For route handlers, behind the proxy's own check: the signed-in member, or a 401 to send back. Only a local development
 * server without Clerk's key lets a request through without a member (`userId` null; the proxy refuses that in production).
 */
export async function memberOrRefusal(): Promise<MemberCheck> {
  const { userId, sessionId } = await signedInUserId();
  if (userId || !isClerkConfigured) return { ok: true, userId, sessionId };
  return { ok: false, response: Response.json({ error: "Sign in to continue." }, { status: 401 }) };
}
