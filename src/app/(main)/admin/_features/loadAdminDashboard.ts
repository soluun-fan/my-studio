import "server-only";
import { getDb } from "@/lib/db/getDb";
import { funnelOf } from "@/lib/analytics/funnelOf";
import { overviewOf } from "@/lib/analytics/overviewOf";
import { syncClerkUsers } from "@/lib/analytics/syncClerkUsers";
import { userActivityOf } from "@/lib/analytics/userActivityOf";
import type { AdminAccess, AdminOverview, FunnelRow, UserActivityPage } from "@/types/activity";
import type { AdminQuery } from "./readAdminQuery";

export type AdminDashboard =
  | { status: "no_database" }
  | { status: "ready"; isSynced: boolean; overview: AdminOverview; funnel: FunnelRow[]; members: UserActivityPage };

/**
 * Everything the dashboard shows, read on the server for an administrator (`access`, from `requireAdmin`). Members are first
 * refreshed from Clerk, so those who signed up and never came back are counted; if Clerk cannot be reached the members
 * already copied are used and the page says so.
 */
export async function loadAdminDashboard(access: AdminAccess, query: AdminQuery): Promise<AdminDashboard> {
  void access;
  const db = await getDb();
  if (!db) return { status: "no_database" };
  const isSynced = await syncClerkUsers(db).then(
    () => true,
    (error: unknown) => {
      console.error("Clerk member sync failed", error);
      return false;
    },
  );
  const [overview, funnel, members] = await Promise.all([
    overviewOf(db),
    funnelOf(db),
    userActivityOf(db, { search: query.search, filter: query.filter, limit: query.pageSize, offset: (query.page - 1) * query.pageSize }),
  ]);
  return { status: "ready", isSynced, overview, funnel, members };
}
