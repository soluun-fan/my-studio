import { beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { audienceReport } from "@/lib/analytics/audienceReport";
import { createPgliteDatabase } from "@/lib/db/createPgliteDatabase";
import { onboardingSchema } from "@/lib/onboarding/onboardingSchema";
import { saveOnboardingRow } from "@/lib/onboarding/saveOnboardingRow";
import type { Database } from "@/types/activity";

vi.mock("server-only", () => ({}));

let database: Database;
// Opening a database takes seconds: one per file, emptied before each test.
beforeAll(async () => { database = await createPgliteDatabase(); }, 60_000);
beforeEach(async () => { await database.query("truncate member_onboarding"); });

describe("onboarding answers", () => {
  it("keep the first answer and count each member once", async () => {
    await saveOnboardingRow(database, "a", { role: "designer", source: "instagram" });
    await saveOnboardingRow(database, "a", { role: "student", source: "tiktok" });
    await saveOnboardingRow(database, "b", { role: "designer", source: "other", sourceOther: "Зурагт" });
    const audience = await audienceReport(database, null);
    expect(audience).toMatchObject({ answered: 2, words: [{ question: "source", text: "Зурагт" }] });
    expect(audience.roles[0]).toEqual({ choice: "designer", people: 2 });
    expect(audience.roles.map((row) => row.choice).at(-1)).toBe("other");
    expect(audience.sources.reduce((sum, row) => sum + row.people, 0)).toBe(2);
  });

  it("fill in a row left empty when questions could be skipped, without adding another", async () => {
    await database.query("insert into member_onboarding (member_key) values ('a')");
    await saveOnboardingRow(database, "a", { role: "student", source: "school" });
    expect(await database.query("select role, source from member_onboarding")).toEqual([{ role: "student", source: "school" }]);
  });

  it("drop free words that do not belong to Other", async () => {
    await saveOnboardingRow(database, "a", { role: "tailor", roleOther: "left over", source: "friend", sourceOther: "" });
    expect((await audienceReport(database, null)).words).toEqual([]);
  });

  it("are checked before they are kept", () => {
    expect(onboardingSchema.safeParse({ role: "king", source: "instagram" }).success).toBe(false);
    expect(onboardingSchema.safeParse({ role: "tailor" }).success).toBe(false);
    expect(onboardingSchema.safeParse({ role: "other", roleOther: "x".repeat(81), source: "friend" }).success).toBe(false);
    expect(onboardingSchema.safeParse({ isSkipped: true }).success).toBe(false);
  });
});
