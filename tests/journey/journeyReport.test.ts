import { beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { journeyReport } from "@/lib/admin/journeyReport";
import { openLocalDatabase } from "@/lib/db/openLocalDatabase";
import { SCHEMA_SQL } from "@/lib/db/schemaSql";
import { rangeStart } from "@/lib/journey/rangeStart";
import { saveJourneyEvent } from "@/lib/journey/saveJourneyEvent";
import type { Database } from "@/types/database";
import type { JourneyEventName, JourneyPerson } from "@/types/journey";

vi.mock("server-only", () => ({}));

/** 21 December 2026, 15:00 in Ulaanbaatar. */
const NOW = Date.parse("2026-12-21T07:00:00Z");
const HOUR = 60 * 60_000;
const PROCESS: JourneyEventName[] = ["image_uploaded", "generation_started", "photo_read", "image_generated", "pattern_generated"];

let database: Database;
// Opening a database takes seconds: one per file, emptied before each test.
beforeAll(async () => { database = await openLocalDatabase(); }, 60_000);
beforeEach(async () => { await database.query("truncate journey_visitors, journey_events"); });

const visitor = (memberKey: string | null = null): JourneyPerson => ({ visitorId: crypto.randomUUID(), memberKey });

/** Someone who does these steps with one photo, `hoursAgo`. */
async function walk(person: JourneyPerson, names: JourneyEventName[], hoursAgo = 2, detail?: string, runId = crypto.randomUUID()) {
  for (const [index, name] of names.entries()) {
    const at = new Date(NOW - hoursAgo * HOUR + index * 1000);
    await saveJourneyEvent(database, person, { name, runId: name === "visit" || name === "signed_in" ? undefined : runId, detail: name === "generation_failed" ? detail : undefined }, at);
  }
  return runId;
}
const report = (from: Date | null = null) => journeyReport(database, from, NOW);
const stopsOf = async () => Object.fromEntries((await report()).stops.filter((stop) => stop.people).map((stop) => [stop.stage, stop.people]));

describe("journey events", () => {
  it("counts a repeated event once, however often it is sent", async () => {
    const person = visitor("m1"), runId = crypto.randomUUID();
    await Promise.all(Array.from({ length: 5 }, () => walk(person, ["visit", "signed_in", ...PROCESS], 2, undefined, runId)));
    const rows = await database.query<{ name: string; times: number }>("select name, count(*)::int as times from journey_events group by name");
    expect(rows).toHaveLength(7);
    expect(rows.every((row) => row.times === 1)).toBe(true);
  });

  it("refuses a result for a photo that was never read, or read in another browser", async () => {
    await walk(visitor(), ["image_generated", "pattern_generated"]);
    const runId = await walk(visitor(), ["image_uploaded", "generation_started", "photo_read"]);
    await walk(visitor(), ["pattern_generated"], 2, undefined, runId);
    expect((await report()).totals).toMatchObject({ imaged: 0, patterned: 0 });
  });

  it("keeps its rows when the schema runs again, as it does on every start", async () => {
    await walk(visitor(), ["visit"]);
    for (const statement of SCHEMA_SQL.split(";").filter((part) => part.trim())) await database.query(statement);
    expect((await report()).totals.visitors).toBe(1);
  });
});

describe("journey report", () => {
  it("is all zeros with no events", async () => {
    const { totals, funnel, recent } = await report();
    expect(Object.values(totals).every((value) => value === 0)).toBe(true);
    expect(funnel.map((row) => row.people)).toEqual([0, 0, 0, 0, 0, 0]);
    expect(recent).toEqual([]);
  });

  it("counts someone who uploads first and signs in later as one person, all the way through", async () => {
    const before = visitor(), member = { ...before, memberKey: "m1" };
    const runId = await walk(before, ["visit", "image_uploaded", "generation_started", "photo_read"], 3);
    await walk(member, ["visit", "signed_in", "image_generated", "pattern_generated"], 2, undefined, runId);
    const { totals, funnel, recent } = await report();
    expect(totals).toEqual({ visitors: 1, uploaded: 1, started: 1, imaged: 1, patterned: 1, abandoned: 0 });
    expect(funnel.map((row) => row.people)).toEqual([1, 1, 1, 1, 1, 1]);
    expect(recent).toEqual([]);
  });

  it("counts a member on two browsers once", async () => {
    await walk(visitor("m1"), ["visit", "signed_in"]);
    await walk(visitor("m1"), ["visit", "signed_in"]);
    expect((await report()).totals.visitors).toBe(1);
  });

  it("tells apart every place people stop", async () => {
    await walk(visitor(), ["visit"]);
    await walk(visitor("a"), ["visit", "signed_in"]);
    await walk(visitor("b"), ["visit", "signed_in", "image_uploaded"]);
    await walk(visitor("c"), ["visit", "signed_in", "image_uploaded", "generation_started"]);
    await walk(visitor("d"), ["visit", "signed_in", "image_uploaded", "generation_started", "generation_failed"], 2, "unreadable");
    await walk(visitor(), ["visit", "image_uploaded", "generation_started", "photo_read"]);
    await walk(visitor("e"), ["visit", "signed_in", "image_uploaded", "generation_started", "photo_read"]);
    await walk(visitor("f"), ["visit", "signed_in", "image_uploaded", "generation_started", "photo_read", "generation_failed"], 2, "drape");
    await walk(visitor("g"), ["visit", "signed_in", ...PROCESS.slice(0, 4)]);
    await walk(visitor("h"), ["visit", "signed_in", ...PROCESS]);
    expect(await stopsOf()).toEqual({ visit: 1, signed_in: 1, upload: 1, generating: 1, failed: 2, sign_in_wall: 1, read: 1, image: 1 });
    const { totals, funnel, recent } = await report();
    expect(totals).toEqual({ visitors: 10, uploaded: 8, started: 7, imaged: 2, patterned: 1, abandoned: 7 });
    expect(funnel.map((row) => row.people)).toEqual([10, 8, 7, 6, 2, 1]);
    expect(recent).toHaveLength(9);
    expect(recent.filter((person) => person.stage === "failed").map((person) => person.failure).sort()).toEqual(["drape", "unreadable"]);
  });

  it("does not lose at the 3D step someone taken straight to the pattern", async () => {
    await walk(visitor("m1"), ["visit", "signed_in", "image_uploaded", "generation_started", "photo_read", "pattern_generated"]);
    const { totals, funnel } = await report();
    expect(funnel.map((row) => row.people)).toEqual([1, 1, 1, 1, 1, 1]);
    expect(totals).toMatchObject({ imaged: 0, patterned: 1 });
  });

  it("does not count a failure that a second try got past", async () => {
    const person = visitor("m1");
    const runId = await walk(person, ["image_uploaded", "generation_started", "generation_failed"], 3, "busy");
    await walk(person, ["photo_read", "image_generated"], 2, undefined, runId);
    expect(await stopsOf()).toEqual({ image: 1 });
  });

  it("does not call someone gone who was here a moment ago", async () => {
    await walk(visitor("m1"), ["visit", "signed_in", "image_uploaded"], 0.1);
    const { totals, stops, recent } = await report();
    expect(totals).toMatchObject({ uploaded: 1, abandoned: 0 });
    expect(stops.every((stop) => stop.people === 0)).toBe(true);
    expect(recent).toEqual([]);
  });

  it("shows codes, never the member's key or the browser's id", async () => {
    const person = visitor("0123456789abcdef0123456789abcdef");
    await walk(person, ["visit", "signed_in"]);
    const { recent } = await report();
    expect(recent[0].code).toMatch(/^[0-9a-f]{8}$/);
    expect(JSON.stringify(recent)).not.toMatch(new RegExp(`${person.memberKey?.slice(0, 8)}|${person.visitorId.slice(0, 8)}`));
  });
});

describe("date filters", () => {
  it("start at midnight in Ulaanbaatar", () => {
    expect(rangeStart("today", NOW)?.toISOString()).toBe("2026-12-20T16:00:00.000Z");
    expect(rangeStart("7d", NOW)?.toISOString()).toBe("2026-12-14T16:00:00.000Z");
    expect(rangeStart("30d", NOW)?.toISOString()).toBe("2026-11-21T16:00:00.000Z");
    expect(rangeStart("all", NOW)).toBeNull();
  });

  it("count only what happened in them", async () => {
    await walk(visitor(), ["visit"], 2);
    await walk(visitor(), ["visit"], 16);
    await walk(visitor(), ["visit"], 24 * 10);
    await walk(visitor(), ["visit"], 24 * 40);
    const visitors = await Promise.all((["today", "7d", "30d", "all"] as const).map(async (range) => (await report(rangeStart(range, NOW))).totals.visitors));
    expect(visitors).toEqual([1, 2, 3, 4]);
  });
});
