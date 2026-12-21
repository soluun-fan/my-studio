import { beforeEach, describe, expect, it, vi } from "vitest";

const session = vi.hoisted(() => ({ userId: null as string | null, sessionId: null as string | null, metadata: {} as Record<string, unknown>, clerk: true }));
const recorded = vi.hoisted(() => [] as { userId: string; kind: string }[]);

vi.mock("server-only", () => ({}));
vi.mock("@/lib/auth/signedInUserId", () => ({ signedInUserId: async () => ({ userId: session.userId, sessionId: session.sessionId }) }));
vi.mock("@/lib/auth/isClerkConfigured", () => ({
  get isClerkConfigured() {
    return session.clerk;
  },
}));
vi.mock("@clerk/nextjs/server", () => ({
  currentUser: async () => (session.userId ? { id: session.userId, publicMetadata: session.metadata } : null),
}));
vi.mock("next/navigation", () => ({
  notFound: () => {
    throw new Error("NEXT_NOT_FOUND");
  },
}));
vi.mock("@/lib/activity/recordActivity", () => ({
  recordActivity: async (userId: string, kind: string) => {
    recorded.push({ userId, kind });
    return true;
  },
}));

const { requireAdmin } = await import("@/lib/auth/requireAdmin");
const { reportActivity } = await import("@/lib/activity/reportActivity");
const { memberOrRefusal } = await import("@/lib/auth/memberOrRefusal");

beforeEach(() => {
  Object.assign(session, { userId: null, sessionId: null, metadata: {}, clerk: true });
  recorded.length = 0;
});

describe("admin access is decided on the server", () => {
  it("hides the admin pages from signed-out visitors", async () => {
    await expect(requireAdmin()).rejects.toThrow("NEXT_NOT_FOUND");
  });

  it("hides them from regular members", async () => {
    session.userId = "user_member";
    await expect(requireAdmin()).rejects.toThrow("NEXT_NOT_FOUND");
    session.metadata = { role: "editor" };
    await expect(requireAdmin()).rejects.toThrow("NEXT_NOT_FOUND");
  });

  it("lets an account with the admin role in its Clerk public metadata in", async () => {
    session.userId = "user_admin";
    session.metadata = { role: "admin" };
    await expect(requireAdmin()).resolves.toMatchObject({ adminUserId: "user_admin" });
  });
});

describe("what the browser may report", () => {
  it("counts a journey step for the signed-in member only", async () => {
    session.userId = "user_a";
    expect(await reportActivity("measurements_submit")).toEqual({ ok: true });
    expect(recorded).toEqual([{ userId: "user_a", kind: "measurements_submit" }]);
  });

  it("refuses signed-out visitors and server-only kinds", async () => {
    expect(await reportActivity("preview_3d")).toEqual({ ok: false });
    session.userId = "user_a";
    expect(await reportActivity("login")).toEqual({ ok: false });
    expect(await reportActivity("photo_upload")).toEqual({ ok: false });
    expect(await reportActivity({ kind: "preview_3d", userId: "someone_else" })).toEqual({ ok: false });
    expect(recorded).toEqual([]);
  });
});

describe("route handlers refuse signed-out callers", () => {
  it("answers 401 without a member", async () => {
    const check = await memberOrRefusal();
    expect(check.ok).toBe(false);
    if (!check.ok) expect(check.response.status).toBe(401);
  });

  it("lets a member through with their id", async () => {
    session.userId = "user_a";
    expect(await memberOrRefusal()).toMatchObject({ ok: true, userId: "user_a" });
  });
});
