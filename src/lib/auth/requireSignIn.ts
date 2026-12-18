import "server-only";
import { redirect } from "next/navigation";
import { AUTH_PATHS } from "./authPaths";
import { isClerkConfigured } from "./isClerkConfigured";
import { signedInUserId } from "./signedInUserId";

/**
 * A product page's own check, behind the proxy's: a signed-out visitor is sent to sign in and brought back to `returnPath`.
 * Returns the member's id (null only on a local development server without Clerk's key).
 */
export async function requireSignIn(returnPath: string): Promise<string | null> {
  const { userId } = await signedInUserId();
  if (userId || !isClerkConfigured) return userId;
  redirect(`${AUTH_PATHS.signIn}?redirect_url=${encodeURIComponent(returnPath)}`);
}
