import { beforeAll, describe, expect, it } from "vitest";
import { countRegistered } from "@/lib/analytics/countRegistered";
import { journeyReport } from "@/lib/analytics/journeyReport";
import { createPgliteDatabase } from "@/lib/db/createPgliteDatabase";
import { rangeStart } from "@/lib/journey/rangeStart";
import { saveJourneyEvent } from "@/lib/journey/saveJourneyEvent";
import type { Database } from "@/types/activity";

/** 21 December 2026, 15:00 in Ulaanbaatar. */
const NOW = Date.parse("2026-12-21T07:00:00Z");
const RANGES = ["today", "7d", "30d", "all"] as const;
const hoursAgo = (hours: number) => new Date(NOW - hours * 60 * 60_000);

let database: Database;
beforeAll(async () => { database = await createPgliteDatabase(); }, 60_000);

describe("date filters", () => {
  it("start at midnight in Ulaanbaatar", () => {
    expect(rangeStart("today", NOW)?.toISOString()).toBe("2026-12-20T16:00:00.000Z");
    expect(rangeStart("7d", NOW)?.toISOString()).toBe("2026-12-14T16:00:00.000Z");
    expect(rangeStart("30d", NOW)?.toISOString()).toBe("2026-11-21T16:00:00.000Z");
    expect(rangeStart("all", NOW)).toBeNull();
  });

  it("count only the visits and registrations made in them", async () => {
    for (const [index, hours] of [2, 16, 24 * 10, 24 * 40].entries()) {
      await saveJourneyEvent(database, { visitorId: crypto.randomUUID(), memberKey: null }, { name: "visit" }, hoursAgo(hours));
      await database.query("insert into app_users (id, created_at) values ($1, $2)", [`member${index}`, hoursAgo(hours)]);
    }
    const from = RANGES.map((range) => rangeStart(range, NOW));
    expect(await Promise.all(from.map(async (start) => (await journeyReport(database, start, NOW)).totals.visitors))).toEqual([1, 2, 3, 4]);
    expect(await Promise.all(from.map((start) => countRegistered(database, start)))).toEqual([1, 2, 3, 4]);
  });
});
