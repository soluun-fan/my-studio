import { beforeEach, expect, it, vi } from "vitest";
import { createPgDatabase } from "@/lib/db/createPgDatabase";
const mocks = vi.hoisted(() => ({ query: vi.fn(), end: vi.fn(), on: vi.fn(), options: {} as Record<string, unknown> }));
vi.mock("server-only", () => ({}));
vi.mock("pg", () => ({ Pool: class {
  constructor(options: Record<string, unknown>) { mocks.options = options; }
  query = mocks.query;
  end = mocks.end;
  on = mocks.on;
} }));
beforeEach(() => { vi.resetAllMocks(); });

it("bounds connection and query waits so activity tracking cannot stall uploads forever", async () => {
  mocks.query.mockResolvedValue({ rows: [] });
  const db = await createPgDatabase("postgres://test");
  expect(mocks.options.connectionTimeoutMillis).toBeGreaterThan(0);
  expect(mocks.options.statement_timeout).toBeGreaterThan(0);
  expect(mocks.options.query_timeout).toBeGreaterThan(0);
  mocks.query.mockRejectedValueOnce(new Error("query timeout"));
  await expect(db.query("SELECT 1")).rejects.toThrow("query timeout");
  expect(mocks.on).toHaveBeenCalledWith("error", expect.any(Function));
});

it("releases the failed pool before another connection attempt", async () => {
  mocks.query.mockRejectedValueOnce(new Error("connection timeout"));
  await expect(createPgDatabase("postgres://test")).rejects.toThrow("connection timeout");
  expect(mocks.end).toHaveBeenCalledOnce();
});
