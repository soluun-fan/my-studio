import { beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { createPgliteDatabase } from "@/lib/db/createPgliteDatabase";
import { feedbackSchema } from "@/lib/feedback/feedbackSchema";
import { latestFeedback } from "@/lib/feedback/latestFeedback";
import { saveFeedback } from "@/lib/feedback/saveFeedback";
import type { Database } from "@/types/activity";

vi.mock("server-only", () => ({}));

let database: Database;
beforeAll(async () => { database = await createPgliteDatabase(); }, 60_000);
beforeEach(async () => { await database.query("truncate feedback"); });

describe("home page feedback", () => {
  it("is kept and read back newest first, an empty contact as none", async () => {
    await saveFeedback(database, { message: "Юбка нэмээрэй", contact: "" });
    await saveFeedback(database, { message: "Баярлалаа", contact: "99112233" });
    const messages = await latestFeedback(database);
    expect(messages.map(({ message, contact }) => [message, contact])).toEqual([["Баярлалаа", "99112233"], ["Юбка нэмээрэй", null]]);
    expect(messages[0].createdAt).toBeInstanceOf(Date);
    expect(await latestFeedback(database, 1)).toHaveLength(1);
  });

  it("is checked before it is kept", () => {
    expect(feedbackSchema.safeParse({ message: "   " }).success).toBe(false);
    expect(feedbackSchema.safeParse({ message: "x".repeat(2001) }).success).toBe(false);
    expect(feedbackSchema.safeParse({ message: "ok", contact: "x".repeat(121) }).success).toBe(false);
    expect(feedbackSchema.parse({ message: " ok " })).toEqual({ message: "ok" });
  });
});
