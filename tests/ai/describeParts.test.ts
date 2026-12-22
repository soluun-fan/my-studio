import { beforeEach, describe, expect, it, vi } from "vitest";
import { AiError } from "@/lib/ai/AiError";
import type { AskReader, ReaderAsk } from "@/types/ai";

vi.mock("server-only", () => ({}));
vi.mock("@/lib/auth/memberOrRefusal", () => ({ memberOrRefusal: async () => ({ ok: true, userId: null, sessionId: null }) }));
vi.mock("@/lib/limits/requesterOf", () => ({ requesterOf: async () => ({ key: "test", scale: 1 }) }));
const readers = vi.hoisted(() => ({ list: [] as AskReader[] }));
vi.mock("@/lib/ai/readerChain", () => ({ readerChain: () => readers.list }));

const { POST } = await import("@/app/api/describe-parts/route");
const { describeParts } = await import("@/lib/ai/describeParts");

const SAILOR = { name: "sailor_collar", on: "neckline", depth: "deep", gather: "none", flare: "none", tiers: "one", confidence: "high" };
const answering = (name: AskReader["name"], answer: () => Promise<unknown>): AskReader & { ask: ReturnType<typeof vi.fn> } => ({ name, ask: vi.fn(answer) });
const post = (body: unknown) => POST(new Request("http://localhost/api/describe-parts", { method: "POST", body: typeof body === "string" ? body : JSON.stringify(body) }));

beforeEach(() => { readers.list = []; });

describe("describing a part in words (D-67)", () => {
  it("asks the reader chain in words only, with the person's text and no photo, and keeps only the agreed words", async () => {
    const claude = answering("claude", async () => ({ parts: [SAILOR, { ...SAILOR, name: "godet" }] }));
    await expect(describeParts("a big sailor collar", undefined, [claude])).resolves.toEqual([SAILOR]);
    const [ask] = claude.ask.mock.calls[0] as [ReaderAsk];
    expect(ask.text).toContain("a big sailor collar");
    expect(ask.photo).toBeUndefined();
    expect(ask.system).toContain("sailor_collar");
  });

  it("passes an answer it cannot use to the next reader, and reports none set up when no reader answers", async () => {
    const next = answering("ollama", async () => ({ parts: [SAILOR] }));
    await expect(describeParts("x", undefined, [answering("gemini", async () => "not json"), next])).resolves.toEqual([SAILOR]);
    await expect(describeParts("x", undefined, [answering("ollama", () => Promise.reject(new AiError("not_configured", 503)))])).rejects.toMatchObject({ code: "not_configured" });
  });

  it("the route checks its input and answers parts", async () => {
    readers.list = [answering("claude", async () => ({ parts: [SAILOR] }))];
    expect((await post({ text: "   " })).status).toBe(400);
    expect((await post({ text: "a".repeat(201) })).status).toBe(400);
    expect((await post("{not json")).status).toBe(400);
    const answer = await post({ text: "a big sailor collar" });
    expect(answer.status).toBe(200);
    expect(await answer.json()).toEqual({ parts: [SAILOR] });
  });

  it("the route never shows a reader's own error, only a code the studio translates", async () => {
    readers.list = [answering("ollama", () => Promise.reject(new AiError("not_configured", 503)))];
    const none = await post({ text: "small flutter sleeves" });
    expect([none.status, await none.json()]).toEqual([503, { error: "not_configured" }]);
    readers.list = [answering("claude", () => Promise.reject(new Error("secret provider detail")))];
    const failed = await post({ text: "small flutter sleeves" });
    const text = await failed.text();
    expect(text).not.toContain("secret");
    expect(JSON.parse(text)).toEqual({ error: "failed" });
  });
});
