import "server-only";
import { isAdmin } from "@/lib/auth/isAdmin";
import { getDatabase } from "@/lib/db/getDatabase";
import { rangeStart } from "@/lib/journey/rangeStart";
import type { AudienceReport, JourneyReport } from "@/types/analytics";
import type { JourneyRange } from "@/types/journey";
import { audienceReport } from "./audienceReport";
import { journeyReport } from "./journeyReport";

type Analytics = { state: "ready"; journey: JourneyReport; audience: AudienceReport } | { state: "failed" | "not_connected" };

/** The dashboard's analytics for a date filter. It checks for an admin itself, so no page can show it to anyone else by mistake. */
export async function getAnalytics(range: JourneyRange, now = Date.now()): Promise<Analytics> {
  if (!(await isAdmin())) throw new Error("Admins only");
  try {
    const database = await getDatabase();
    if (!database) return { state: "not_connected" };
    const from = rangeStart(range, now);
    const [journey, audience] = await Promise.all([journeyReport(database, from, now), audienceReport(database, from)]);
    return { state: "ready", journey, audience };
  } catch (error) {
    console.error("Analytics not loaded", error instanceof Error ? error.message : "");
    return { state: "failed" };
  }
}
