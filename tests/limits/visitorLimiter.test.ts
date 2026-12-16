import { describe, expect, it } from "vitest";
import { VisitorLimiter } from "@/lib/limits/VisitorLimiter";

describe("per-visitor limits (launch)", () => {
  it("allows only `inFlight` at once per visitor, and frees a place when one ends", () => {
    const limiter = new VisitorLimiter({ inFlight: 2, perWindow: 100, windowMs: 60_000 });
    const [a, b] = [limiter.take("x", 0), limiter.take("x", 1)];
    expect(a.ok && b.ok).toBe(true);
    expect(limiter.take("x", 2)).toEqual({ ok: false, retryAfterSeconds: 5 });
    expect(limiter.take("y", 2).ok).toBe(true);
    if (a.ok) { a.release(); a.release(); }
    expect(limiter.take("x", 3).ok).toBe(true);
    expect(limiter.take("x", 4).ok).toBe(false);
  });

  it("allows `perWindow` per window, then says when to retry; the window slides", () => {
    const limiter = new VisitorLimiter({ inFlight: 10, perWindow: 3, windowMs: 60_000 });
    for (const at of [0, 10_000, 20_000]) { const t = limiter.take("x", at); if (t.ok) t.release(); }
    expect(limiter.take("x", 30_000)).toEqual({ ok: false, retryAfterSeconds: 30 });
    expect(limiter.take("x", 60_001).ok).toBe(true);
  });

  it("a member's scale multiplies the window's budget, not the number at once", () => {
    const limiter = new VisitorLimiter({ inFlight: 1, perWindow: 2, windowMs: 60_000 });
    for (const at of [0, 1, 2, 3, 4, 5]) { const t = limiter.take("member", at, 3); expect(t.ok).toBe(true); if (t.ok) t.release(); }
    expect(limiter.take("member", 6, 3).ok).toBe(false);
    const held = limiter.take("other", 7, 3);
    expect(held.ok && !limiter.take("other", 8, 3).ok).toBe(true);
  });
});
