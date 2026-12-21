import "server-only";
import { requireAdmin } from "@/lib/auth/requireAdmin";
import type { AdminAccess } from "@/types/activity";

/** The dashboard's guard: administrators only, checked on the server (anyone else gets "not found"). */
export async function requireAdminAccess(): Promise<AdminAccess> {
  return requireAdmin();
}
