import "server-only";
import { getDb } from "@/lib/db/getDb";
import { audienceReport } from "@/lib/analytics/audienceReport";
import { countRegistered } from "@/lib/analytics/countRegistered";
import { funnelOf } from "@/lib/analytics/funnelOf";
import { journeyReport } from "@/lib/analytics/journeyReport";
import { overviewOf } from "@/lib/analytics/overviewOf";
import { syncClerkUsers } from "@/lib/analytics/syncClerkUsers";
import { userActivityOf } from "@/lib/analytics/userActivityOf";
import { latestFeedback } from "@/lib/feedback/latestFeedback";
import { rangeStart } from "@/lib/journey/rangeStart";
import type { AudienceReport, JourneyReport } from "@/types/analytics";
import type { AdminAccess, AdminOverview, FunnelRow, UserActivityPage } from "@/types/activity";
import type { FeedbackMessage } from "@/types/feedback";
import type { AdminQuery } from "./readAdminQuery";

export type AdminDashboard =
  | { status: "no_database" }
  | {
      status: "ready"; isSynced: boolean; overview: AdminOverview; funnel: FunnelRow[]; members: UserActivityPage;
      journey: JourneyReport; audience: AudienceReport; registered: number; feedback: FeedbackMessage[];
    };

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
  const now = Date.now(), from = rangeStart(query.range, now);
  const [overview, funnel, members, journey, audience, registered, feedback] = await Promise.all([
    overviewOf(db),
    funnelOf(db),
    userActivityOf(db, { search: query.search, filter: query.filter, limit: query.pageSize, offset: (query.page - 1) * query.pageSize }),
    journeyReport(db, from, now),
    audienceReport(db, from),
    countRegistered(db, from),
    latestFeedback(db),
  ]);
  return { status: "ready", isSynced, overview, funnel, members, journey, audience, registered, feedback };
}
