import { beforeEach, describe, expect, it, vi } from "vitest";
import { createPgliteDatabase } from "@/lib/db/createPgliteDatabase";
import { insertEvent } from "@/lib/activity/insertEvent";
import { insertGeneration } from "@/lib/activity/insertGeneration";
import { saveUser } from "@/lib/activity/saveUser";
import { memberKeyOf } from "@/lib/journey/memberKeyOf";
import type { Database } from "@/types/activity";
import { remapMemberIds } from "../../scripts/clerk-move/remapMemberIds.mjs";

vi.mock("server-only", () => ({}));

let db: Database;
const OLD = "user_devAAA";
const NEW = "user_prodAAA";
const OTHER = "user_devBBB";

async function count(sql: string, params: unknown[]): Promise<number> {
  const [row] = await db.query<{ n: number }>(sql, params);
  return row.n;
}

async function seedMember(id: string): Promise<void> {
  await saveUser(db, { id, email: `${id}@example.com`, name: id, createdAt: new Date("2026-11-01T00:00:00Z"), lastActiveAt: null });
  await insertEvent(db, id, "login", `sess_${id}`);
  await insertGeneration(db, id, "tee");
  await db.query(`insert into member_onboarding (member_key, role, source) values ($1, 'tailor', 'instagram')`, [memberKeyOf(id)]);
  const visitor = crypto.randomUUID();
  await db.query(`insert into journey_visitors (visitor_id, member_key) values ($1, $2)`, [visitor, memberKeyOf(id)]);
  await db.query(`insert into journey_events (dedupe_key, visitor_id, member_key, name) values ($1, $2, $3, 'visit')`, [`k_${id}`, visitor, memberKeyOf(id)]);
}

beforeEach(async () => {
  db = await createPgliteDatabase();
  await seedMember(OLD);
  await seedMember(OTHER);
});

describe("moving members to their production Clerk ids", () => {
  it("moves every row of the member, and only theirs, to the new id and its member key", async () => {
    const moved = await remapMemberIds(db, [{ from: OLD, to: NEW }]);
    expect(moved).toEqual({ users: 1, generations: 1, events: 1, onboarding: 1, visitors: 1, journeyEvents: 1 });
    expect(await count(`select count(*)::int n from app_users where id = $1`, [OLD])).toBe(0);
    const [user] = await db.query<{ email: string }>(`select email from app_users where id = $1`, [NEW]);
    expect(user.email).toBe(`${OLD}@example.com`);
    expect(await count(`select count(*)::int n from generations where user_id = $1`, [NEW])).toBe(1);
    expect(await count(`select count(*)::int n from events where user_id = $1`, [NEW])).toBe(1);
    for (const table of ["member_onboarding", "journey_visitors", "journey_events"]) {
      expect(await count(`select count(*)::int n from ${table} where member_key = $1`, [memberKeyOf(NEW)])).toBe(1);
      expect(await count(`select count(*)::int n from ${table} where member_key = $1`, [memberKeyOf(OLD)])).toBe(0);
    }
    expect(await count(`select count(*)::int n from events where user_id = $1`, [OTHER])).toBe(1);
  });

  it("merges rows written under the old id after a first run, and changes nothing on a repeat", async () => {
    await remapMemberIds(db, [{ from: OLD, to: NEW }]);
    // The old site kept running until the deploy: a new login and the admin sync brought the old id back.
    await saveUser(db, { id: OLD, email: `${OLD}@example.com`, name: OLD, createdAt: new Date("2026-11-01T00:00:00Z"), lastActiveAt: new Date() });
    await insertEvent(db, OLD, "login", "sess_late");
    const second = await remapMemberIds(db, [{ from: OLD, to: NEW }]);
    expect(second.events).toBe(1);
    expect(await count(`select count(*)::int n from events where user_id = $1`, [NEW])).toBe(2);
    expect(await count(`select count(*)::int n from app_users where id = $1`, [OLD])).toBe(0);
    const third = await remapMemberIds(db, [{ from: OLD, to: NEW }]);
    expect(third).toEqual({ users: 0, generations: 0, events: 0, onboarding: 0, visitors: 0, journeyEvents: 0 });
  });

  it("keeps answers already given under the new id", async () => {
    await db.query(`insert into member_onboarding (member_key, role, source) values ($1, 'designer', null)`, [memberKeyOf(NEW)]);
    await remapMemberIds(db, [{ from: OLD, to: NEW }]);
    const [row] = await db.query<{ role: string; source: string }>(`select role, source from member_onboarding where member_key = $1`, [memberKeyOf(NEW)]);
    expect(row).toEqual({ role: "designer", source: "instagram" });
  });

  it("is undone by moving the pairs back", async () => {
    await remapMemberIds(db, [{ from: OLD, to: NEW }]);
    await remapMemberIds(db, [{ from: NEW, to: OLD }]);
    expect(await count(`select count(*)::int n from events where user_id = $1`, [OLD])).toBe(1);
    expect(await count(`select count(*)::int n from member_onboarding where member_key = $1`, [memberKeyOf(OLD)])).toBe(1);
    expect(await count(`select count(*)::int n from app_users where id = $1`, [NEW])).toBe(0);
  });

  it("refuses bad pairs before changing a row", async () => {
    for (const pairs of [
      [{ from: OLD, to: "not-an-id" }],
      [{ from: OLD, to: OLD }],
      [{ from: OLD, to: NEW }, { from: OLD, to: "user_prodCCC" }],
      [{ from: OLD, to: NEW }, { from: NEW, to: "user_prodCCC" }],
    ]) {
      await expect(remapMemberIds(db, pairs)).rejects.toThrow();
    }
    expect(await count(`select count(*)::int n from app_users where id = $1`, [OLD])).toBe(1);
  });
});
