import "server-only";
import { currentUser } from "@clerk/nextjs/server";
import { notFound } from "next/navigation";
import type { AdminAccess } from "@/types/activity";
import { signedInUserId } from "./signedInUserId";

/**
 * Lets only administrators past, checked on the server for every admin page: the account must carry `role: "admin"` in its
 * Clerk public metadata, which only the server or the Clerk dashboard can set (`scripts/grant-admin.mjs`), never the
 * browser. Anyone else gets "not found", so the admin pages do not even show they exist.
 */
export async function requireAdmin(): Promise<AdminAccess> {
  const { userId } = await signedInUserId();
  if (!userId) notFound();
  const user = await currentUser();
  if (!user || user.id !== userId || user.publicMetadata.role !== "admin") notFound();
  return { adminUserId: user.id, brand: "admin-access" };
}
