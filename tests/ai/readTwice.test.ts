import { describe, expect, it, vi } from "vitest";
import { AiError } from "@/lib/ai/AiError";
import { AI_SETTINGS } from "@/lib/ai/aiSettings";
import { readTwice } from "@/lib/ai/readTwice";

vi.mock("server-only", () => ({}));

/** A read that answers `answer` after `ms`, or rejects when cancelled. */
const after = <Answer>(ms: number, answer: Answer) => (signal: AbortSignal) => new Promise<Answer>((resolve, reject) => {
  const timer = setTimeout(() => resolve(answer), ms);
  signal.addEventListener("abort", () => { clearTimeout(timer); reject(new AiError("busy", 503)); }, { once: true });
});

describe("reading a photo twice", () => {
  it("returns both readings, the first one in first", async () => {
    let call = 0;
    const result = await readTwice((signal) => (call++ === 0 ? after(30, "slow") : after(5, "fast"))(signal));
    expect(result).toEqual({ first: "fast", second: "slow" });
  });

  it("uses the one that answered when the other fails", async () => {
    let call = 0;
    const result = await readTwice((signal) => (call++ === 0 ? Promise.reject(new AiError("failed", 502)) : after(5, "ok")(signal)));
    expect(result).toEqual({ first: "ok", second: null });
  });

  it("throws the reader's error when both fail", async () => {
    await expect(readTwice(() => Promise.reject(new AiError("busy", 503)))).rejects.toMatchObject({ code: "busy" });
  });

  it("never waits past the grace for a slow second reading, and cancels it", async () => {
    vi.useFakeTimers();
    let call = 0, cancelled = false;
    const reading = readTwice((signal) => {
      signal.addEventListener("abort", () => { cancelled = true; });
      return (call++ === 0 ? after(10, "quick") : after(AI_SETTINGS.secondReadGraceMs * 3, "late"))(signal);
    });
    await vi.advanceTimersByTimeAsync(AI_SETTINGS.secondReadGraceMs + 50);
    await expect(reading).resolves.toEqual({ first: "quick", second: null });
    expect(cancelled).toBe(true);
    vi.useRealTimers();
  });
});
