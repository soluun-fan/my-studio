import { beforeEach, describe, expect, it, vi } from "vitest";
import { createPgliteDatabase } from "@/lib/db/createPgliteDatabase";
import type { Database } from "@/types/activity";

const holder = vi.hoisted(() => ({ db: null as Database | null }));
vi.mock("server-only", () => ({}));
vi.mock("@/lib/db/getDb", () => ({ getDb: async () => holder.db }));

const { trackGeneration } = await import("@/lib/activity/trackGeneration");

const statuses = async () => (await holder.db!.query<{ status: string; error: string | null }>(`select status, error from generations`)).map((row) => [row.status, row.error]);

beforeEach(async () => {
  holder.db = await createPgliteDatabase();
});

describe("each generation is recorded with how it ended", () => {
  it("succeeded", async () => {
    expect(await trackGeneration("user_a", "tee", new AbortController().signal, async () => "garment")).toBe("garment");
    expect(await statuses()).toEqual([["succeeded", null]]);
  });

  it("failed when it throws, and the error still reaches the caller", async () => {
    await expect(trackGeneration("user_a", "tee", new AbortController().signal, async () => { throw new Error("solver diverged"); })).rejects.toThrow("solver diverged");
    expect(await statuses()).toEqual([["failed", "solver diverged"]]);
  });

  it("failed when the server was too busy", async () => {
    expect(await trackGeneration("user_a", "tee", new AbortController().signal, async () => null)).toBeNull();
    expect(await statuses()).toEqual([["failed", "busy"]]);
  });

  it("abandoned when the member left first", async () => {
    const leaving = new AbortController();
    await expect(trackGeneration("user_a", "tee", leaving.signal, async () => { leaving.abort(); throw new Error("No longer wanted"); })).rejects.toThrow();
    expect(await statuses()).toEqual([["abandoned", null]]);
  });

  it("still generates when there is no database", async () => {
    holder.db = null;
    expect(await trackGeneration("user_a", "tee", new AbortController().signal, async () => "garment")).toBe("garment");
  });
});
