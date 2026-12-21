import "server-only";
import { currentUser } from "@clerk/nextjs/server";
import { isClerkConfigured } from "./isClerkConfigured";

/**
 * An admin is a signed-in Clerk account whose public metadata says `{ "role": "admin" }`. Only the Clerk dashboard or the
 * backend API can set it; the member cannot. Without Clerk, or when Clerk does not answer, nobody is an admin.
 */
export async function isAdmin(): Promise<boolean> {
  if (!isClerkConfigured) return false;
  try {
    const user = await currentUser();
    return user?.publicMetadata.role === "admin";
  } catch {
    return false;
  }
}
