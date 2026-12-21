import { beforeEach, describe, expect, it } from "vitest";
import { createPgliteDatabase } from "@/lib/db/createPgliteDatabase";
import { finishGeneration } from "@/lib/activity/finishGeneration";
import { insertEvent } from "@/lib/activity/insertEvent";
import { insertGeneration } from "@/lib/activity/insertGeneration";
import { saveUser } from "@/lib/activity/saveUser";
import { funnelOf } from "@/lib/analytics/funnelOf";
import { overviewOf } from "@/lib/analytics/overviewOf";
import { userActivityOf } from "@/lib/analytics/userActivityOf";
import type { Database } from "@/types/activity";

let db: Database;
const daysAgo = (days: number) => new Date(Date.now() - days * 86_400_000);

/**
 * Four members: `ann` went the whole way, `bob` uploaded but every generation failed, `cy` registered 20 days ago and never
 * came back, `di` registered 60 days ago and only logged in (long ago).
 */
beforeEach(async () => {
  db = await createPgliteDatabase();
  await saveUser(db, { id: "ann", email: "ann@example.com", name: "Ann Lee", createdAt: daysAgo(0.1), lastActiveAt: null });
  await saveUser(db, { id: "bob", email: "bob@example.com", name: "Bob 100%", createdAt: daysAgo(3), lastActiveAt: null });
  await saveUser(db, { id: "cy", email: "cy@example.com", name: null, createdAt: daysAgo(20), lastActiveAt: null });
  await saveUser(db, { id: "di", email: "di@example.com", name: null, createdAt: daysAgo(60), lastActiveAt: null });
  for (const kind of ["login", "photo_upload", "measurements_submit", "preview_3d", "pattern_download"] as const) await insertEvent(db, "ann", kind, "ann_s1");
  await finishGeneration(db, await insertGeneration(db, "ann", "tee"), "succeeded");
  await finishGeneration(db, await insertGeneration(db, "ann", "tee"), "abandoned");
  await insertEvent(db, "bob", "login", "bob_s1");
  await insertEvent(db, "bob", "photo_upload");
  await finishGeneration(db, await insertGeneration(db, "bob", "dress"), "failed", "busy");
  await insertEvent(db, "di", "login", "di_s1");
  await db.query(`update events set created_at = $1 where user_id = 'di'`, [daysAgo(45)]);
});

describe("admin analytics from real rows", () => {
  it("counts the overview", async () => {
    expect(await overviewOf(db)).toEqual({
      totalUsers: 4,
      newUsers: { day: 1, week: 2, month: 3 },
      activeUsers: { day: 2, week: 2, month: 2 },
      generations: { total: 3, succeeded: 1, failed: 1, abandoned: 1 },
      abandonedUsers: 1,
      photoUploads: 2,
      previews: 1,
      downloads: 1,
    });
  });

  it("counts the funnel by distinct members", async () => {
    const funnel = Object.fromEntries((await funnelOf(db)).map((row) => [row.stage, row.users]));
    expect(funnel).toEqual({
      registration: 4,
      login: 3,
      photo_upload: 2,
      measurements_submit: 1,
      generation: 2,
      generation_success: 1,
      preview_3d: 1,
      pattern_download: 1,
    });
  });

  it("lists members with their generation counts, newest first", async () => {
    const { rows, total } = await userActivityOf(db, { search: "", filter: "all", limit: 10, offset: 0 });
    expect(total).toBe(4);
    expect(rows.map((row) => row.id)).toEqual(["ann", "bob", "cy", "di"]);
    expect(rows[0]).toMatchObject({ generations: 2, succeeded: 1, failed: 0 });
    expect(rows[1]).toMatchObject({ generations: 1, succeeded: 0, failed: 1 });
    expect(rows[2].lastActiveAt).toBeNull();
  });

  it("finds members who never generated a pattern", async () => {
    const { rows, total } = await userActivityOf(db, { search: "", filter: "never_generated", limit: 10, offset: 0 });
    expect(total).toBe(2);
    expect(rows.map((row) => row.id)).toEqual(["cy", "di"]);
  });

  it("searches by email or name, treating % and _ literally", async () => {
    expect((await userActivityOf(db, { search: "ANN@", filter: "all", limit: 10, offset: 0 })).rows.map((row) => row.id)).toEqual(["ann"]);
    expect((await userActivityOf(db, { search: "100%", filter: "all", limit: 10, offset: 0 })).rows.map((row) => row.id)).toEqual(["bob"]);
    expect((await userActivityOf(db, { search: "%", filter: "all", limit: 10, offset: 0 })).total).toBe(1);
  });

  it("pages through members", async () => {
    const page = await userActivityOf(db, { search: "", filter: "all", limit: 2, offset: 2 });
    expect(page.total).toBe(4);
    expect(page.rows.map((row) => row.id)).toEqual(["cy", "di"]);
  });
});
