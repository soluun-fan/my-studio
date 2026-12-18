import { beforeEach, describe, expect, it } from "vitest";
import { createPgliteDatabase } from "@/lib/db/createPgliteDatabase";
import { finishGeneration } from "@/lib/activity/finishGeneration";
import { insertEvent } from "@/lib/activity/insertEvent";
import { insertGeneration } from "@/lib/activity/insertGeneration";
import { saveUser } from "@/lib/activity/saveUser";
import { historyOf } from "@/lib/analytics/historyOf";
import type { Database } from "@/types/activity";

let db: Database;

beforeEach(async () => {
  db = await createPgliteDatabase();
});

describe("recording activity", () => {
  it("keeps one login per Clerk session", async () => {
    expect(await insertEvent(db, "user_a", "login", "sess_1")).toBe(true);
    expect(await insertEvent(db, "user_a", "login", "sess_1")).toBe(false);
    expect(await insertEvent(db, "user_a", "login", "sess_2")).toBe(true);
    const [row] = await db.query<{ n: number }>(`select count(*)::int as n from events where kind = 'login'`);
    expect(row.n).toBe(2);
  });

  it("counts a repeated report from the same member once, but not another member's", async () => {
    expect(await insertEvent(db, "user_a", "pattern_download")).toBe(true);
    expect(await insertEvent(db, "user_a", "pattern_download")).toBe(false);
    expect(await insertEvent(db, "user_b", "pattern_download")).toBe(true);
    expect(await insertEvent(db, "user_a", "preview_3d")).toBe(true);
  });

  it("makes a member row for activity before Clerk's details arrive, then fills it in", async () => {
    await insertEvent(db, "user_a", "photo_upload");
    const signedUp = new Date("2026-11-01T10:00:00Z");
    await saveUser(db, { id: "user_a", email: "a@example.com", name: "A", createdAt: signedUp, lastActiveAt: null });
    const [user] = await db.query<{ email: string; created_at: Date; last_active_at: Date | null }>(`select email, created_at, last_active_at from app_users where id = 'user_a'`);
    expect(user.email).toBe("a@example.com");
    expect(user.created_at.toISOString()).toBe(signedUp.toISOString());
    // Clerk had no last-active time; the activity's own one is kept.
    expect(user.last_active_at).not.toBeNull();
  });

  it("records failed generations apart from successful ones, and never rewrites an ended one", async () => {
    const ok = await insertGeneration(db, "user_a", "tee");
    const bad = await insertGeneration(db, "user_a", "dress");
    await finishGeneration(db, ok, "succeeded");
    await finishGeneration(db, bad, "failed", "solver diverged");
    await finishGeneration(db, ok, "failed", "late");
    const rows = await db.query<{ id: string; status: string; error: string | null }>(`select id, status, error from generations order by started_at`);
    expect(rows.find((row) => row.id === ok)).toMatchObject({ status: "succeeded", error: null });
    expect(rows.find((row) => row.id === bad)).toMatchObject({ status: "failed", error: "solver diverged" });
  });

  it("keeps each member's history to themselves", async () => {
    await insertEvent(db, "user_a", "photo_upload");
    await finishGeneration(db, await insertGeneration(db, "user_a", "tee"), "succeeded");
    await insertEvent(db, "user_b", "measurements_submit");
    await insertGeneration(db, "user_b", "skirt");
    const history = await historyOf(db, "user_a", 50);
    expect(history.map((item) => item.kind).sort()).toEqual(["generation_succeeded", "photo_upload"]);
    expect(history.some((item) => item.garment === "skirt")).toBe(false);
  });

  it("rejects activity kinds the schema does not know", async () => {
    await insertEvent(db, "user_a", "login", "s");
    await expect(db.query(`insert into events (user_id, kind) values ('user_a', 'admin_granted')`)).rejects.toThrow();
  });
});
