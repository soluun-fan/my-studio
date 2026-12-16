export type LimitTicket = { ok: true; release: () => void } | { ok: false; retryAfterSeconds: number };

/**
 * Per-visitor limits for a costly server route: at most `inFlight` requests at once per visitor and `perWindow` started per
 * `windowMs`. In memory, so each server instance counts on its own (on Vercel a visitor may meet several instances: this is a
 * guard against one visitor holding every worker, not a firewall). Keys are forgotten once their window is empty.
 * `scale` multiplies the window's budget (signed-in members get more, `requesterOf`).
 */
export class VisitorLimiter {
  private readonly running = new Map<string, number>();
  private readonly started = new Map<string, number[]>();

  constructor(private readonly limits: { inFlight: number; perWindow: number; windowMs: number }) {}

  take(key: string, now = Date.now(), scale = 1): LimitTicket {
    const { inFlight, windowMs } = this.limits;
    const perWindow = this.limits.perWindow * scale;
    const recent = (this.started.get(key) ?? []).filter((at) => now - at < windowMs);
    if (recent.length >= perWindow) return { ok: false, retryAfterSeconds: Math.ceil((recent[0] + windowMs - now) / 1000) };
    const busy = this.running.get(key) ?? 0;
    if (busy >= inFlight) return { ok: false, retryAfterSeconds: 5 };
    this.started.set(key, [...recent, now]);
    this.running.set(key, busy + 1);
    let isReleased = false;
    return {
      ok: true,
      release: () => {
        if (isReleased) return;
        isReleased = true;
        const left = (this.running.get(key) ?? 1) - 1;
        if (left > 0) this.running.set(key, left);
        else this.running.delete(key);
        if (this.started.size > 10_000) this.forgetOld(Date.now());
      },
    };
  }

  private forgetOld(now: number) {
    for (const [key, times] of this.started) if (times.every((at) => now - at >= this.limits.windowMs)) this.started.delete(key);
  }
}
