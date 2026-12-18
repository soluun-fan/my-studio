import "server-only";
import { requireAdmin } from "@/lib/auth/requireAdmin";
import type { AdminAccess } from "@/types/activity";

/** A member's page is for administrators only, checked on the server (anyone else gets "not found"). */
export async function requireMemberPageAccess(): Promise<AdminAccess> {
  return requireAdmin();
}
